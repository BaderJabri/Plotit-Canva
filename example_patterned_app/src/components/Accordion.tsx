/*React*/
import React, { useContext, useEffect, useState } from "react";

/*Context*/
import { ImagesContext } from "../context/images.context";

/*Style*/
import style from "styles/custom.css";
import clsx from "clsx";

export const Accordion = ({
  title,
  showImagePreview,
  children,
}: {
  title: string;
  showImagePreview: boolean;
  children: React.ReactNode;
}) => {
  const { openGalleryPreviewAccordion, setOpenGalleryPreviewAccordion } =
    useContext(ImagesContext);

  const [isOpen, setIsOpen] = useState(showImagePreview);

  const toggleAccordion = () => {
    if (openGalleryPreviewAccordion) {
      setOpenGalleryPreviewAccordion(false);
    } else {
      setOpenGalleryPreviewAccordion(true);
    }
  };

  useEffect(() => {
    setIsOpen(openGalleryPreviewAccordion);
  }, [openGalleryPreviewAccordion]);

  return (
    <div className={clsx(style.accordion)}>
      <div
        className={clsx(
          style.accordionItem,
          !isOpen ? style.accordionItemCollapsed : "",
        )}
      >
        <div className={clsx(style.accordionContent)}>{children}</div>
      </div>
    </div>
  );
};
