import { useEffect, useState } from "react";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";
import PosterFallback from "../../assets/images/no-poster.png";

type Props = {
  src: string;
  className?: string;
  alt?: string;
  // Other pictures of the same event, tried in order when the first one is broken.
  fallbacks?: string[];
  // Called once the picture loaded, or when every candidate failed.
  onSettled?: () => void;
};

// Tries the next picture when one fails to load, and only shows the placeholder
// when none of them work, instead of leaving a blank box.
const Img = ({ src, className, alt, fallbacks, onSettled }: Props) => {
  const [failedCount, setFailedCount] = useState(0);
  const sources = [src, ...(fallbacks || [])];
  const key = sources.join("|");

  useEffect(() => {
    setFailedCount(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const allFailed = failedCount >= sources.length;
  useEffect(() => {
    if (allFailed && onSettled) onSettled();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFailed]);

  if (allFailed) {
    return (
      <img className={className || ""} alt={alt} src={PosterFallback} />
    );
  }

  return (
    <LazyLoadImage
      key={failedCount}
      className={className || ""}
      alt={alt}
      effect="blur"
      src={sources[failedCount]}
      afterLoad={() => onSettled && onSettled()}
      onError={() => setFailedCount((n) => n + 1)}
    />
  );
};

export default Img;
