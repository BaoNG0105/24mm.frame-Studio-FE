import { Trash2, Upload } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxImageSize = 5 * 1024 * 1024;
const maxImages = 3;

function ImagePreview({ file }) {
  const imageRef = useRef(null);

  useEffect(() => {
    const previewUrl = URL.createObjectURL(file);
    imageRef.current.src = previewUrl;
    return () => URL.revokeObjectURL(previewUrl);
  }, [file]);

  return <img ref={imageRef} alt="" className="aspect-4/3 w-full rounded-lg bg-muted object-cover" />;
}

export function ServiceImagePicker({ files, onChange, disabled = false }) {
  const { t } = useTranslation();
  const inputId = useId();
  const [error, setError] = useState(null);

  function handleSelection(event) {
    const selected = Array.from(event.currentTarget.files);
    event.currentTarget.value = '';
    if (!selected.length) return;

    if (files.length + selected.length > maxImages) {
      setError('imageFileLimit');
      return;
    }
    if (selected.some((file) => !file.size || !(file.type ? imageTypes.includes(file.type) : /\.(jpe?g|png|webp)$/i.test(file.name)))) {
      setError('imageFileInvalid');
      return;
    }
    if (selected.some((file) => file.size > maxImageSize)) {
      setError('imageFileTooLarge');
      return;
    }

    setError(null);
    onChange([...files, ...selected]);
  }

  return (
    <div className="grid min-w-0 gap-3">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.lastModified}-${index}`} className="relative">
              <ImagePreview file={file} />
              {index === 0 && <span className="absolute bottom-2 left-2 rounded-md bg-black/75 px-2 py-1 text-xs text-white">{t('adminServices.coverImage')}</span>}
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={disabled}
                aria-label={t('adminServices.removeImage', { number: index + 1 })}
                className="absolute top-2 right-2"
                onClick={() => {
                  setError(null);
                  onChange(files.filter((_, fileIndex) => fileIndex !== index));
                }}
              >
                <Trash2 size={16} aria-hidden="true" />
              </Button>
            </li>
          ))}
        {files.length < maxImages && (
          <li className={files.length ? undefined : 'col-span-full'}>
            <input
              id={inputId}
              type="file"
              multiple={files.length < maxImages - 1}
              accept={imageTypes.join(',')}
              className="peer sr-only"
              aria-describedby={`${inputId}-hint`}
              disabled={disabled}
              onChange={handleSelection}
            />
            <label htmlFor={inputId} className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#c23b0b]/50 bg-[#c23b0b]/10 px-4 py-2 text-center text-sm font-semibold text-[#ad3309] hover:bg-[#c23b0b]/20 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:cursor-default peer-disabled:opacity-60 dark:text-[#ff986d] ${files.length ? 'aspect-4/3 flex-col' : ''}`}>
              <Upload size={18} aria-hidden="true" />
              {t(files.length ? 'adminServices.addImages' : 'adminServices.chooseImages')}
            </label>
          </li>
        )}
      </ul>
      <p id={`${inputId}-hint`} className="text-xs text-muted-foreground">{t('adminServices.imageRequirements')}</p>
      {error && <p role="alert" className="text-sm text-[#ad3309] dark:text-[#ff986d]">{t(`adminServices.${error}`)}</p>}
    </div>
  );
}
