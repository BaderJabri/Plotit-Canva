let mixpanel = require("mixpanel-browser");

mixpanel.init(`${process.env.MIXPANEL_TOKEN}`, {
  debug: false,
  ignore_dnt: true,
});

export default mixpanel;
