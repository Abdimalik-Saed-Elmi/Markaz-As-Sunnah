'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { FormControl, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Camera, Upload, X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Control, Controller } from 'react-hook-form';

interface ImageUploadProps {
  control: Control<any>;
  name?: string;
  label?: string;
  defaultImage?: string | null;
}

export default function ImageUpload({ 
  control, 
  name = "profileImage", 
  label = "Profile Picture",
  defaultImage
}: ImageUploadProps) {
  const [previewImage, setPreviewImage] = useState<string | null>(defaultImage || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (onChange: (value: string | null) => void) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.includes('image/')) {
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const imageData = reader.result as string;
      setPreviewImage(imageData);
      onChange(imageData);
    };
    reader.readAsDataURL(file);
  };

  const handleCancelUpload = (onChange: (value: string | null) => void) => () => {
    setPreviewImage(defaultImage || null);
    onChange(defaultImage || null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultImage || null}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <FormItem className="flex flex-col items-center">
          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200 self-start mb-2">
            {label}
          </FormLabel>
          
          <div className="mb-4 relative group w-full flex flex-col items-center">
            <Avatar className="w-32 h-32 border-4 border-white shadow-lg">
              {previewImage ? (
                <div className="relative w-full h-full">
                  <AvatarImage src={previewImage} alt="Student photo" className="object-cover" />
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
                  +
                </AvatarFallback>
              )}
            </Avatar>
            
            <FormControl>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange(onChange)}
                className="hidden"
                accept="image/*"
              />
            </FormControl>

            <div className="mt-4 flex gap-2 w-full max-w-[270px]">
              {previewImage ? (
                <>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={handleCancelUpload(onChange)}
                    type="button"
                  >
                    <X size={16} className="mr-1" /> Remove
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => fileInputRef.current?.click()}
                    type="button"
                  >
                    <Camera size={16} className="mr-1" /> Change
                  </Button>
                </>
              ) : (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={() => fileInputRef.current?.click()}
                  type="button"
                >
                  <Upload size={16} className="mr-1" /> Upload Photo
                </Button>
              )}
            </div>
          </div>
          
          {error && <FormMessage className="text-red-500">{error.message}</FormMessage>}
        </FormItem>
      )}
    />
  );
}
