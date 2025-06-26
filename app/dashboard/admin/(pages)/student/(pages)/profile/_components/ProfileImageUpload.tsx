'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Camera, Upload, X, Check } from 'lucide-react';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface ProfileImageUploadProps {
  studentId: string;
  currentImage?: string | null;
  studentName: string;
}

export default function ProfileImageUpload({ studentId, currentImage, studentName }: ProfileImageUploadProps) {
  const [image, setImage] = useState<string | null>(currentImage || null);
  const [previewImage, setPreviewImage] = useState<string | null>(currentImage || null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Split the name to get initials
  const initials = studentName
    .split(' ')
    .map(name => name[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.includes('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPreviewImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const uploadImage = useCallback(async () => {
    if (!previewImage || uploading) return;
    
    try {
      setUploading(true);
      
      const response = await fetch(`/api/admin/student/${studentId}/upload-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: previewImage }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload image');
      }
      
      // Update the UI with the new image URL
      setImage(data.profilePicture);
      toast.success('Profile picture updated successfully');
      
      // Refresh the page to see the updated image
      router.refresh();
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  }, [previewImage, studentId, router]);

  const cancelUpload = () => {
    setPreviewImage(image);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="border shadow-sm">
      <CardContent className="p-4 flex flex-col items-center">
        <div className="mb-4 relative group">
          <Avatar className="w-32 h-32 border-4 border-white shadow-lg">
            {previewImage ? (
              <div className="relative w-full h-full">
                <AvatarImage src={previewImage} alt={studentName} className="object-cover" />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-white hover:bg-black/20"
                  >
                    <Camera size={20} />
                  </Button>
                </div>
              </div>
            ) : (
              <AvatarFallback className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                {initials}
              </AvatarFallback>
            )}
          </Avatar>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*"
          />
        </div>
        
        {/* Show these buttons only when a new preview is selected */}
        {previewImage !== image && (
          <div className="flex gap-2 w-full">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={cancelUpload}
              disabled={uploading}
            >
              <X size={16} className="mr-1" /> Cancel
            </Button>
            <Button 
              size="sm" 
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600"
              onClick={uploadImage}
              disabled={uploading}
            >
              {uploading ? (
                <div className="flex items-center">
                  <div className="animate-spin mr-1">
                    <Upload size={16} />
                  </div>
                  Uploading...
                </div>
              ) : (
                <>
                  <Check size={16} className="mr-1" /> Save
                </>
              )}
            </Button>
          </div>
        )}
        
        {previewImage === image && (
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full mt-2"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} className="mr-1" /> Change Photo
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
