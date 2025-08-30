import { randomPrompts } from "../constants";

export const getRandomPrompts = () => {
  const randomPatternNumber = Math.floor(Math.random() * randomPrompts.length);

  return randomPrompts[randomPatternNumber];
};
