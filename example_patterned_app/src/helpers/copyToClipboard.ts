export const copyToClipboard = () => {
  const pricingUrl = "https://www.patterned.ai/pricing";
  const tempInput = document.createElement("input");
  tempInput.value = pricingUrl;
  document.body.appendChild(tempInput);
  tempInput.select();
  document.execCommand("copy");
  document.body.removeChild(tempInput);
};
