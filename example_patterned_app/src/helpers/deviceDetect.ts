const ios = () => {
  if (typeof window === `undefined` || typeof navigator === `undefined`)
    return false;

  return /iPhone|iPad|iPod/i.test(
    navigator.userAgent ||
      navigator.vendor ||
      (window.opera && opera.toString() === `[object Opera]`),
  );
};

const iPhone = () => {
  if (typeof window === `undefined` || typeof navigator === `undefined`)
    return false;

  return /iPhone/i.test(
    navigator.userAgent ||
      navigator.vendor ||
      (window.opera && opera.toString() === `[object Opera]`),
  );
};

const iPad = () => {
  if (typeof window === `undefined` || typeof navigator === `undefined`)
    return false;

  return /iPad/i.test(
    navigator.userAgent ||
      navigator.vendor ||
      (window.opera && opera.toString() === `[object Opera]`),
  );
};

const android = () => {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }

  return /Android/i.test(navigator.userAgent);
};

const isIos = ios();
const isIPhone = iPhone();
const isIPad = iPad();
const isAndroid = android();

export { isIPad, isIPhone, isIos, isAndroid };
