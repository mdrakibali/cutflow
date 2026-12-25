import { Copy } from '@/components/ui/copy';
import { DeviceVideo } from '@/components/ui/device-video';
import { Glass } from '@/components/ui/glass';
import { MediaImage } from '@/components/ui/media-image';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { TRANSCRIPT } from '@/features/editor/data/reference-transcript';
import type { CaptionPreviewProps } from '@/features/editor/types/caption-tab';
import { classes } from '@/utils/classes';

export function CaptionPreview({ clip, current, preset, reference }: CaptionPreviewProps) {
  return (
    <Glass className="aspect-[1.6] items-center overflow-hidden rounded-panel">
      {clip?.uri && clip.kind !== 'image' ? (
        <DeviceVideo className="w-full h-full rounded-panel" uri={clip.uri} />
      ) : (
        <MediaImage
          className="h-full aspect-[0.75] rounded-none"
          source={
            reference ? DESIGN_ASSETS.creatorPortrait : clip?.uri ? { uri: clip.uri } : undefined
          }
        />
      )}
      {current?.text ? (
        <Glass
          className="absolute bottom-4 min-w-[58%] max-w-[82%] px-2 py-[6px] rounded-[10px]"
          frosted
        >
          {reference &&
          current.id === 'highlight' &&
          current.text === TRANSCRIPT[1]?.text &&
          preset === 'Highlight' ? (
            <>
              <Copy className="text-center" variant="label">
                AI can help you
              </Copy>
              <Copy className="text-center font-emphasis text-[16px] text-primary">
                edit faster.
              </Copy>
            </>
          ) : (
            <Copy
              className={classes(
                preset === 'Highlight' ? 'text-primary' : 'text-ink',
                'text-center',
                preset === 'Bold' && 'font-emphasis text-[16px]',
              )}
              variant="label"
              numberOfLines={3}
            >
              {current.text}
            </Copy>
          )}
        </Glass>
      ) : null}
    </Glass>
  );
}
