import P5 from "p5";
import { isMobile } from "react-device-detect";

// Function to set up the sketch
function setupSketch(sketch, sketchWidth, sketchHeight, img, resizeFactor) {
  const adjustedImgWidth = img.width * resizeFactor;
  const adjustedImgHeight = img.height * resizeFactor;

  const nRepeatWidth = Math.ceil(sketchWidth / adjustedImgWidth);
  const nRepeatHeight = Math.ceil(sketchHeight / adjustedImgHeight);

  // console.log("inside setupSketch");
  // console.log("resizeFactor", resizeFactor);
  // console.log('nRepeatWidth', nRepeatWidth);
  // console.log('nRepeatHeight', nRepeatHeight);

  sketch.setup = () => {
    sketch.createCanvas(sketchWidth, sketchHeight);
    sketch.noLoop();
  };

  sketch.draw = () => {
    sketch.push();
    for (let x = 0; x < nRepeatWidth; x++) {
      for (let y = 0; y < nRepeatHeight; y++) {
        sketch.image(
          img,
          x * adjustedImgWidth,
          y * adjustedImgHeight,
          adjustedImgWidth,
          adjustedImgHeight
        );
      }
    }
    sketch.pop();
    // console.log("original sketch width and height", sketch.width, sketch.height);
  };
}

// Function to generate the pattern
export async function testCreatePatternImage(
  canvasWidth: number,
  canvasHeight: number,
  imgUrl: string,
  zoom: number,
  outputFileType: string,
  compressionRate: number
) {
  const desiredAspectRatio = canvasWidth / canvasHeight;

  // Load the image and get its dimensions
  const img: any = await new Promise((resolve) => {
    new P5((sketch) => {
      sketch.preload = () => {
        const image = sketch.loadImage(imgUrl, () => {
          resolve(image);
        });
      };
    });
  });

  // Calculate the largest possible width and height that will keep the desired aspect ratio
  let sketchWidth, sketchHeight;
  let resizeFactor = 1;

  let maxWidth = 3000;
  let maxHeight = 3000;

  if (isMobile) {
    maxWidth = 1200;
    maxHeight = 1200;
  }

  const previewSize = 300; // approximate preview window size to match preceived zoom

  const zoomFactor = zoom / ((img.width / previewSize) * 100);
  // console.log("zoom", zoom)
  // console.log("zoom factor", zoomFactor)

  const nWidthRepetitions = canvasWidth / (img.width * zoomFactor);
  const nHeightRepetitions = canvasHeight / (img.height * zoomFactor);

  // console.log("nWidthRepetitions", nWidthRepetitions)
  // console.log("nHeightRepetitions", nHeightRepetitions)

  let expandedWidth = Math.ceil(nWidthRepetitions * img.width);
  let expandedHeight = Math.ceil(nHeightRepetitions * img.height);

  // console.log("expandedWidth", expandedWidth)
  // console.log("expandedHeight", expandedHeight)

  if (expandedWidth / expandedHeight > desiredAspectRatio) {
    sketchWidth = expandedWidth;
    sketchHeight = expandedWidth / desiredAspectRatio;
  } else {
    sketchHeight = expandedHeight;
    sketchWidth = expandedHeight * desiredAspectRatio;
  }

  // Check if the image exceeds specific resolution and needs resizing to avoid hitting file size limit
  if (sketchWidth > maxWidth || sketchHeight > maxHeight) {
    if (sketchWidth > sketchHeight) {
      resizeFactor = maxWidth / sketchWidth;
      sketchWidth = maxWidth;
      sketchHeight = maxWidth / desiredAspectRatio;
    } else {
      resizeFactor = maxHeight / sketchHeight;
      sketchHeight = maxHeight;
      sketchWidth = maxHeight * desiredAspectRatio;
    }
  }

  // Create the sketch with the desired size
  const canvas: any = await new Promise((resolve) => {
    new P5((sketch) => {
      setupSketch(sketch, sketchWidth, sketchHeight, img, resizeFactor);
      resolve(sketch);
    });
  });

  // console.log("resulting sketch width and height", canvas.width, canvas.height);

  // Get the data URL for the final image
  // console.log({ outputFileType, compressionRate });

  const dataUrl = await canvas.canvas.toDataURL(
    `image/${outputFileType}`,
    compressionRate
  );

  await canvas.remove();

  await canvas?.select("#defaultCanvas0")?.remove();
  await canvas?.select("#defaultCanvas1")?.remove();
  await canvas?.select("#defaultCanvas2")?.remove();
  await canvas?.select("#defaultCanvas3")?.remove();

  return dataUrl;
}
