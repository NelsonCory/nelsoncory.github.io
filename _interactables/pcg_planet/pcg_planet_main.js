import * as Phaser from "https://cdn.jsdelivr.net/npm/phaser@3/dist/phaser.esm.js";

class PCGData {
  static planetTypes = ["Temperate", "Jungle","Desert","Oceanic","Volcanic"];
  static planetSafety= ["Hazardous","Death World", "Safe", "ecological dead zone"]
  static interestingFeatures = ["Alien Ruins","Imperial Remnants","Federation Outposts","Autonomous Farming Communities","general sense of unease","a hunger, instilled upon all witnesses", "a combination taco bell and pizza hut"]
  static nameComponents = ["ka","ki","ko","ku","ke","sa","si","so","su","se","ta","ti","to","tu","te","to","na","ni","no","nu","ne","ha","hi","ho","hu","he","ma","mi","mo","mu","me","ra","ri","ro","ru","re","la","li","lo","lu","le"]
  static planetColor = ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#00FFFF", "#FFA500", "#800080", "#008000"]
}




export default class RedCircleScene extends Phaser.Scene {
  create() {
    this.add.circle(400, 300, 80, 0xff0000);
  }
}