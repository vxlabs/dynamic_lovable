import { useState, useRef, useCallback, useEffect } from "react";
import ReactCrop, { type Crop as CropArea, type PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import { getCollection, addDocument, orderBy } from "@/lib/firestore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Upload, Check, Search, Crop, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { FileRecord } from "@/types";

interface ImageManagerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}

const ImageManager = ({ open, onClose, onSelect }: ImageManagerProps) => {
  const [images, setImages] = useState<(FileRecord & { id: string })[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const [cropMode, setCropMode] = useState(false);
  const [crop, setCrop] = useState<CropArea>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const cropImgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const fetchImages = useCallback(async () => {
    setLoading(true);
    try {
      const all = await getCollection<FileRecord>("files", orderBy("uploadedAt"));
      setImages(all.filter((f) => f.type?.startsWith("image/")));
    } catch (err) {
      console.error("Failed to fetch images:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchImages();
      setSelectedUrl(null);
      setCropMode(false);
      setCrop(undefined);
      setCompletedCrop(undefined);
    }
  }, [open, fetchImages]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    setUploading(true);
    setProgress(0);

    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;

        const storageRef = ref(storage, `uploads/${Date.now()}_${file.name}`);
        const task = uploadBytesResumable(storageRef, file);

        await new Promise<void>((resolve, reject) => {
          task.on(
            "state_changed",
            (snap) => setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
            (error) => reject(error),
            async () => {
              try {
                const url = await getDownloadURL(task.snapshot.ref);
                await addDocument("files", {
                  name: file.name,
                  url,
                  size: file.size,
                  type: file.type,
                  folder: "uploads",
                });
                resolve();
              } catch (error) {
                reject(error);
              }
            }
          );
        });
      }

      await fetchImages();
      toast({ title: "Uploaded", description: "Image(s) uploaded successfully." });
    } catch (err) {
      console.error("Image upload failed:", err);
      toast({
        title: "Upload failed",
        description: "Could not upload image. Please try a smaller file or check permissions.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const filteredImages = images.filter((img) =>
    !search || img.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCropComplete = async () => {
    if (!completedCrop || !cropImgRef.current || !canvasRef.current) return;

    const image = cropImgRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = completedCrop.width * scaleX;
    canvas.height = completedCrop.height * scaleY;

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    );

    // Upload cropped image
    canvas.toBlob(async (blob) => {
      if (!blob) return;

      setUploading(true);
      setProgress(0);

      const fileName = `cropped_${Date.now()}.jpg`;
      const storageRef = ref(storage, `uploads/${fileName}`);
      const task = uploadBytesResumable(storageRef, blob);

      task.on(
        "state_changed",
        (snap) => setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
        (error) => {
          console.error("Cropped image upload failed:", error);
          setUploading(false);
          setProgress(0);
          toast({
            title: "Crop upload failed",
            description: "Could not save cropped image. Please try again.",
            variant: "destructive",
          });
        },
        async () => {
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            await addDocument("files", {
              name: fileName,
              url,
              size: blob.size,
              type: "image/jpeg",
              folder: "uploads",
            });
            setCropMode(false);
            setSelectedUrl(url);
            await fetchImages();
            toast({ title: "Cropped", description: "Cropped image saved." });
          } catch (error) {
            console.error("Failed to save cropped image metadata:", error);
            toast({
              title: "Crop save failed",
              description: "Image uploaded but metadata save failed.",
              variant: "destructive",
            });
          } finally {
            setUploading(false);
            setProgress(0);
          }
        }
      );
    }, "image/jpeg", 0.9);
  };

  const handleInsert = () => {
    if (selectedUrl) {
      onSelect(selectedUrl);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-display tracking-wider">IMAGE MANAGER</DialogTitle>
        </DialogHeader>

        <canvas ref={canvasRef} className="hidden" />

        {cropMode && selectedUrl ? (
          <div className="flex-1 flex flex-col gap-4 overflow-hidden">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Drag to select crop area</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setCropMode(false)}>
                  <X className="mr-1 h-4 w-4" /> Cancel
                </Button>
                <Button size="sm" onClick={handleCropComplete} disabled={!completedCrop || uploading}>
                  <Check className="mr-1 h-4 w-4" /> {uploading ? "Saving..." : "Apply Crop"}
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-auto flex items-center justify-center bg-muted/30 rounded-lg p-4">
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                onComplete={(c) => setCompletedCrop(c)}
              >
                <img
                  ref={cropImgRef}
                  src={selectedUrl}
                  alt="Crop preview"
                  className="max-h-[50vh] object-contain"
                  crossOrigin="anonymous"
                />
              </ReactCrop>
            </div>
          </div>
        ) : (
          <Tabs defaultValue="library" className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="w-fit">
              <TabsTrigger value="library">Image Library</TabsTrigger>
              <TabsTrigger value="upload">Upload New</TabsTrigger>
              <TabsTrigger value="url">From URL</TabsTrigger>
            </TabsList>

            <TabsContent value="library" className="flex-1 flex flex-col gap-3 overflow-hidden mt-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search images..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>

              <ScrollArea className="flex-1">
                {loading ? (
                  <div className="grid grid-cols-4 gap-3 p-1">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="aspect-square animate-pulse rounded-lg bg-muted" />
                    ))}
                  </div>
                ) : filteredImages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <p>No images found.</p>
                    <p className="text-sm">Upload images to get started.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 p-1">
                    {filteredImages.map((img) => (
                      <button
                        key={img.id}
                        onClick={() => setSelectedUrl(img.url)}
                        className={`group relative aspect-square overflow-hidden rounded-lg border-2 transition-all ${
                          selectedUrl === img.url
                            ? "border-primary ring-2 ring-primary/30"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={img.name}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                        {selectedUrl === img.url && (
                          <div className="absolute inset-0 flex items-center justify-center bg-primary/20">
                            <Check className="h-8 w-8 text-primary" />
                          </div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="truncate text-xs text-white">{img.name}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="upload" className="mt-3">
              <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
                <Upload className="mb-4 h-10 w-10 text-muted-foreground" />
                <p className="text-lg font-medium">Drop images here or click to upload</p>
                <p className="mt-1 text-sm text-muted-foreground">PNG, JPG, GIF, WebP up to 20MB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleUpload}
                />
                <Button className="mt-4" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                  <Upload className="mr-2 h-4 w-4" /> {uploading ? "Uploading..." : "Choose Files"}
                </Button>
                {uploading && (
                  <div className="mt-4 w-full max-w-xs">
                    <Progress value={progress} className="h-2" />
                    <p className="mt-1 text-xs text-muted-foreground">{progress}%</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="url" className="mt-3">
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Paste an image URL to insert directly</p>
                  <Input
                    placeholder="https://example.com/image.jpg"
                    value={selectedUrl || ""}
                    onChange={(e) => setSelectedUrl(e.target.value)}
                  />
                </div>
                {selectedUrl && selectedUrl.startsWith("http") && (
                  <div className="rounded-lg border border-border p-4">
                    <img
                      src={selectedUrl}
                      alt="Preview"
                      className="max-h-48 rounded object-contain"
                      onError={() => setSelectedUrl(null)}
                    />
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        )}

        <DialogFooter className="flex items-center justify-between gap-2 border-t border-border pt-4">
          <div className="flex gap-2">
            {selectedUrl && !cropMode && (
              <Button variant="outline" size="sm" onClick={() => setCropMode(true)}>
                <Crop className="mr-1 h-4 w-4" /> Crop
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleInsert} disabled={!selectedUrl}>
              <Check className="mr-1 h-4 w-4" /> Insert Image
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImageManager;
