import * as Phaser from "https://cdn.jsdelivr.net/npm/phaser@3/dist/phaser.esm.js";

const SEED = [13,7];

class Planet {
  constructor(planetType, planetSafety, interestingFeatures, planetColor,planetName){
    this.planetType = planetType;
    this.planetSafety = planetSafety;
    this.interestingFeatures = interestingFeatures;
    this.planetColor = planetColor;
    this.planetName = planetName;
  }
}


class PCGData {
  static planetTypes = ["Temperate", "Jungle","Desert","Oceanic","Volcanic"];
  static planetSafety= ["Hazardous","Death World", "Safe", "ecological dead zone"]
  static interestingFeatures = ["Alien Ruins","Imperial Remnants","Federation Outposts","Autonomous Farming Communities","a general sense of unease","a hunger, instilled upon all witnesses", "a combination taco bell and pizza hut"]
  static nameComponents = ["ka","ki","ko","ku","ke","sa","si","so","su","se","ta","ti","to","tu","te","to","na","ni","no","nu","ne","ha","hi","ho","hu","he","ma","mi","mo","mu","me","ra","ri","ro","ru","re","la","li","lo","lu","le"]
  static planetColor = ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#00FFFF", "#FFA500", "#800080", "#008000"]
  static planetSize = ["Small", "Medium", "Large"]


calcSeedSum(seed){
  let sum = 0;
  for (let i = 0; i < seed.length; i++) {
    sum += seed[i];
  }
  return sum;
}


generateName(seed){
  let seedSum = this.calcSeedSum(seed);
  const length = 2 + (seedSum % 3); // Random length between 2 and 4
  var name = "";
  for (let i = 0; i < length; i++) {
    seedSum += length;
    name += PCGData.nameComponents[seedSum % PCGData.nameComponents.length];
  }
  return name;
}

generatePlanet(seed){
  const seedSum = this.calcSeedSum(seed);
  return new Planet(
    this.planetTypes = PCGData.planetTypes[seedSum % PCGData.planetTypes.length],
    this.planetSafety = PCGData.planetSafety[seedSum % PCGData.planetSafety.length],
    this.interestingFeatures = PCGData.interestingFeatures[seedSum % PCGData.interestingFeatures.length],
    this.planetColor = PCGData.planetColor[seedSum % PCGData.planetColor.length],
    this.planetName = this.generateName(seed)
  );
}

}

console.log("Generating planet with seed:", SEED);
const pcgData = new PCGData();
console.log(pcgData.generatePlanet(SEED));


export default class RedCircleScene extends Phaser.Scene {
  create() {
    this.add.circle(400, 300, 80, 0xff0000);
  }
}