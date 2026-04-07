/**
 * File Upload Component
 * Reusable component for uploading files (images, videos)
 */

import { useState, useRef } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { fileUploadService, FileType } from "@/services/api.file-upload.service";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  type: FileType;
  onUploadSuccess: (url: string) => void;
  onUploadError?: (error: Error) => void;
  folder?: string;
  maxSize?: number; // in MB
  accept?: string;
  className?: string;
  disabled?: boolean;
  currentFile?: string; // Current file URL to display
}

const MAX_SIZES: Record<FileType, number> = {
  image: 5, // 5MB
  video: 100, // 100MB
};

const ACCEPT_TYPES: Record<FileType, string> = {
  image: "image/jpeg,image/png,image/gif,image/webp",
  video: "video/mp4,video/webm,video/ogg,video/quicktime",
};

export const FileUpload = ({
  type,
  onUploadSuccess,
  onUploadError,
  folder,
  maxSize,
  accept,
  className,
  disabled,
  currentFile,
}: FileUploadProps) => {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState<string | null>(currentFile || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxFileSize = maxSize || MAX_SIZES[type];
  const acceptTypes = accept || ACCEPT_TYPES[type];

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxFileSize) {
      toast({
        title: "Erreur",
        description: `Le fichier est trop volumineux. Taille maximale: ${maxFileSize}MB`,
        variant: "destructive",
      });
      return;
    }

    // Check file type
    if (!acceptTypes.split(",").some((type) => file.type.includes(type.split("/")[1]))) {
      toast({
        title: "Erreur",
        description: `Type de fichier non supporté. Types acceptés: ${acceptTypes}`,
        variant: "destructive",
      });
      return;
    }

    // Create preview
    if (type === "image") {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }

    // Upload file
    setUploading(true);
    setProgress(0);

    try {
      const response = await fileUploadService.uploadFile(file, type, folder);
      if (response.success && response.data) {
        setPreview(response.data.url);
        onUploadSuccess(response.data.url);
        toast({
          title: "Succès",
          description: "Fichier uploadé avec succès.",
        });
      } else {
        throw new Error(response.message || "Erreur lors de l'upload");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Erreur lors de l'upload";
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      });
      onUploadError?.(error instanceof Error ? error : new Error(errorMessage));
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onUploadSuccess("");
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-4">
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptTypes}
          onChange={handleFileSelect}
          disabled={disabled || uploading}
          className="hidden"
          id={`file-upload-${type}`}
        />
        <label htmlFor={`file-upload-${type}`}>
          <Button
            type="button"
            variant="outline"
            disabled={disabled || uploading}
            className="cursor-pointer"
            asChild
          >
            <span>
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Upload...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  {preview ? "Changer le fichier" : `Uploader ${type === "image" ? "une image" : "une vidéo"}`}
                </>
              )}
            </span>
          </Button>
        </label>
        {preview && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRemove}
            disabled={uploading}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {uploading && (
        <div className="space-y-1">
          <Progress value={progress} />
          <p className="text-xs text-muted-foreground">Upload en cours...</p>
        </div>
      )}

      {preview && type === "image" && (
        <div className="mt-4">
          <img
            src={preview}
            alt="Preview"
            className="max-w-full h-auto rounded-lg border border-border"
          />
        </div>
      )}

      {preview && type === "video" && (
        <div className="mt-4">
          <video
            src={preview}
            controls
            className="max-w-full h-auto rounded-lg border border-border"
          />
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Taille maximale: {maxFileSize}MB
      </p>
    </div>
  );
};

