import React, { useEffect, useState } from 'react';
import { resolveVideoPlayableUrl } from '../lib/firestoreService';

interface ResolvedVideoProps extends Omit<React.VideoHTMLAttributes<HTMLVideoElement>, 'src'> {
  videoUrl: string;
}

/**
 * Drop-in <video> wrapper that plays direct https:// / blob: URLs immediately
 * and transparently resolves Firestore-stored /siteVideos/... tracks into cached Blob URLs.
 */
export const ResolvedVideo: React.FC<ResolvedVideoProps> = ({ videoUrl, ...videoProps }) => {
  const isFirestoreVideo = videoUrl.trim().startsWith('/siteVideos/');
  const [resolvedSrc, setResolvedSrc] = useState<string>(() =>
    isFirestoreVideo ? '' : videoUrl.trim(),
  );

  useEffect(() => {
    let active = true;
    let createdBlob = '';
    const trimmed = videoUrl.trim();

    if (!trimmed) {
      setResolvedSrc('');
      return;
    }

    if (!trimmed.startsWith('/siteVideos/')) {
      setResolvedSrc(trimmed);
      return;
    }

    setResolvedSrc('');
    resolveVideoPlayableUrl(trimmed)
      .then((res) => {
        if (!active) {
          if (res.isBlob && res.src) URL.revokeObjectURL(res.src);
          return;
        }
        if (res.isBlob && res.src) createdBlob = res.src;
        setResolvedSrc(res.src);
      })
      .catch(() => {
        if (active) setResolvedSrc('');
      });

    return () => {
      active = false;
      if (createdBlob) URL.revokeObjectURL(createdBlob);
    };
  }, [videoUrl]);

  if (!resolvedSrc) {
    return null;
  }

  return <video key={resolvedSrc} src={resolvedSrc} {...videoProps} />;
};
