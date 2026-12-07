import Image from "next/image";
import React from "react";
import { IoClose } from "react-icons/io5";

function PhotoLibrary({ setImage, onClose }) {
  const images = [
    "/avatars/1.png",
    "/avatars/2.png",
    "/avatars/3.png",
    "/avatars/4.png",
    "/avatars/5.png",
    "/avatars/6.png",
    "/avatars/7.png",
    "/avatars/8.png",
    "/avatars/9.png",
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-center items-center bg-[rgba(23,23,30,0.32)] backdrop-blur-[3px] dark:bg-black/60 animate-fade">
      <div className="max-h-[90vh] w-max bg-card text-card-foreground gap-6 rounded-sheet p-5 shadow-lift overflow-auto animate-pop">
        <div>
          <IoClose className="press box-content h-5 w-5 p-1.5 cursor-pointer float-right rounded-full bg-muted text-muted-foreground hover:text-foreground" onClick={onClose} />
        </div>
        <div className="grid grid-cols-3 justify-center items-center gap-x-8 gap-y-6 p-6 w-full">
          {images.map((image, index) => (
            <div
              key={index}
              className="press h-28 w-28 cursor-pointer grid place-items-center rounded-full hover:bg-muted active:scale-95"
              onClick={() => {
                setImage(image);
                onClose();
              }}
            >
              <div className="size-24 relative">
                <Image src={image} alt={`avatar-${index}`} className="rounded-full bg-muted" fill />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PhotoLibrary;
