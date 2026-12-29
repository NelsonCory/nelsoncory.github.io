import * as Phaser from "https://unpkg.com/phaser@3/dist/phaser.esm.js";

class Planet {
  constructor(planetType, planetSafety, interestingFeatures, planetColor, planetName, planetSize, offset, planetSprite){
    this.planetType = planetType;
    this.planetSafety = planetSafety;
    this.interestingFeatures = interestingFeatures;
    this.planetColor = planetColor;
    this.planetName = planetName;
    this.planetSize = planetSize;
    this.offset = offset;
    this.planetSprite = planetSprite;
  }
}


class PCGData {
  static planetTypes = ["Temperate", "Jungle","Desert","Oceanic","Volcanic"];
  static planetSafety= ["Hazardous","Death World", "Safe", "ecological dead zone"]
  static interestingFeatures = ["Alien Ruins","Imperial Remnants","Federation Outposts","Autonomous Farming Communities","a general sense of unease","a hunger, instilled upon all witnesses", "a combination taco bell and pizza hut"]
  static nameComponents = ["ka","ki","ko","ku","ke","sa","si","so","su","se","ta","ti","to","tu","te","to","na","ni","no","nu","ne","ha","hi","ho","hu","he","ma","mi","mo","mu","me","ra","ri","ro","ru","re","la","li","lo","lu","le"]
  static planetColor = ["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#00FFFF", "#FFA500", "#800080", "#008000"]
  static planetSize = ["Small", "Medium", "Large"]
  static planetSprites = ["planet_type_a", "planet_type_b", "planet_type_c", "planet_type_d", "planet_type_e"]


calcSeedSum(seed){
  let sum = 0;
  for (let i = 0; i < seed.length; i++) {
    sum += seed[i];
  }
  return sum;
}

pickFromSeed(list, seedValue){
  return list[positiveMod(seedValue, list.length)];
}


generateName(seed){
  let seedSum = this.calcSeedSum(seed);
  const length = 2 + positiveMod(seedSum, 3); // Random length between 2 and 4
  var name = "";
  for (let i = 0; i < length; i++) {
    seedSum += length;
    name += PCGData.nameComponents[positiveMod(seedSum, PCGData.nameComponents.length)];
  }
  return name.charAt(0).toUpperCase() + name.slice(1);
}

generateOffset(seed, planetSize, layout, layoutScale){
  const radius = getPlanetRadius(planetSize, layoutScale);
  const maxX = Math.max(0, Math.floor(layout.cellWidth / 2 - radius - 12 * layoutScale));
  const maxY = Math.max(0, Math.floor(layout.cellHeight / 2 - radius - 32 * layoutScale));
  return [
    positiveMod(seed[0], maxX * 2 + 1) - maxX,
    positiveMod(seed[1], maxY * 2 + 1) - maxY
  ];
}

generatePlanet(seed, layout, layoutScale){
  const seedSum = this.calcSeedSum(seed);
  const planetSize = this.pickFromSeed(PCGData.planetSize, seedSum);
  return new Planet(
    this.pickFromSeed(PCGData.planetTypes, seedSum),
    this.pickFromSeed(PCGData.planetSafety, seedSum),
    this.pickFromSeed(PCGData.interestingFeatures, seedSum),
    this.pickFromSeed(PCGData.planetColor, seedSum),
    this.generateName(seed),
    planetSize,
    this.generateOffset(seed, planetSize, layout, layoutScale),
    this.pickFromSeed(PCGData.planetSprites, seedSum)
  );
}

generatePlanets(seed, width, height){
  const count = 4 + positiveMod(this.calcSeedSum(seed), 5); // 4 to 8 planets
  const layout = getGridLayout(count, width, height);
  const layoutScale = getLayoutScale(width, height);
  const planets = [];
  let planetSeed = seed;

  for (let i = 0; i < count; i++) {
    planets.push(this.generatePlanet(planetSeed, layout, layoutScale));
    planetSeed = advanceSeed(planetSeed);
  }

  return planets;
}

}

function positiveMod(value, modulus) {
  return ((value % modulus) + modulus) % modulus;
}

function starNoise(index, salt) {
  let n = Math.imul(index + 1, 374761393) + Math.imul(salt + 1, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function advanceSeed(seed) {
  return [seed[1], seed[0] + seed[1]];
}

function isNumericSeedValue(value) {
  return /^-?\d+$/.test(value.trim());
}

function restrictToNumbers(input) {
  input.addEventListener("beforeinput", (event) => {
    if (event.data == null) {
      return;
    }

    const nextValue = input.value.slice(0, input.selectionStart) + event.data + input.value.slice(input.selectionEnd);
    if (nextValue !== "" && nextValue !== "-" && !/^-?\d*$/.test(nextValue)) {
      event.preventDefault();
    }
  });

  input.addEventListener("input", () => {
    const cleaned = input.value.replace(/[^0-9\-]/g, "");
    const normalized = cleaned.replace(/(?!^)-/g, "");

    if (input.value !== normalized) {
      input.value = normalized;
    }
  });
}

function parseSeed(firstValue, secondValue) {
  if (!isNumericSeedValue(firstValue) || !isNumericSeedValue(secondValue)) {
    return null;
  }

  const seed = [Number(firstValue), Number(secondValue)];
  if (seed.some((n) => !Number.isFinite(n))) {
    return null;
  }

  return seed;
}

function createRandomSeed() {
  return [
    Math.floor(Math.random() * 10000),
    Math.floor(Math.random() * 10000)
  ];
}

const PLANET_RADIUS = {
  Small: 28,
  Medium: 42,
  Large: 56
};

const PLANET_SHEET = {
  frameWidth: 128,
  frameHeight: 128,
  atlasColumns: 16
};

const PLANET_SPRITE_KEYS = ["planet_type_a", "planet_type_b", "planet_type_c", "planet_type_d", "planet_type_e"];

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load ${url}`));
    image.src = url;
  });
}

function packPlanetSheet(image) {
  const frameWidth = PLANET_SHEET.frameWidth;
  const frameHeight = PLANET_SHEET.frameHeight;
  const frameCount = Math.floor(image.width / frameWidth);
  const columns = PLANET_SHEET.atlasColumns;
  const rows = Math.ceil(frameCount / columns);
  const canvas = document.createElement("canvas");
  canvas.width = columns * frameWidth;
  canvas.height = rows * frameHeight;

  const context = canvas.getContext("2d");
  context.imageSmoothingEnabled = false;

  for (let i = 0; i < frameCount; i++) {
    const column = i % columns;
    const row = Math.floor(i / columns);
    context.drawImage(
      image,
      i * frameWidth,
      0,
      frameWidth,
      frameHeight,
      column * frameWidth,
      row * frameHeight,
      frameWidth,
      frameHeight
    );
  }

  return { canvas, frameCount, columns };
}

function measurePlanetContentSize(image) {
  const frameWidth = PLANET_SHEET.frameWidth;
  const frameHeight = PLANET_SHEET.frameHeight;
  const canvas = document.createElement("canvas");
  canvas.width = frameWidth;
  canvas.height = frameHeight;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, frameWidth, frameHeight, 0, 0, frameWidth, frameHeight);

  const pixels = context.getImageData(0, 0, frameWidth, frameHeight).data;
  let minX = frameWidth;
  let minY = frameHeight;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < frameHeight; y++) {
    for (let x = 0; x < frameWidth; x++) {
      if (pixels[(y * frameWidth + x) * 4 + 3] > 10) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }

  return Math.max(maxX - minX + 1, maxY - minY + 1);
}

const PLANET_COLOR_NAMES = {
  "#FF0000": "red",
  "#00FF00": "green",
  "#0000FF": "blue",
  "#FFFF00": "yellow",
  "#FF00FF": "magenta",
  "#00FFFF": "cyan",
  "#FFA500": "orange",
  "#800080": "purple",
  "#008000": "dark green"
};

const BASE_CANVAS_WIDTH = 800;
const BASE_CANVAS_HEIGHT = 600;
const MIN_CANVAS_WIDTH = 280;
const MIN_CANVAS_HEIGHT = 210;

function getLayoutScale(width, height) {
  return Math.min(1, width / BASE_CANVAS_WIDTH, height / BASE_CANVAS_HEIGHT);
}

function getPlanetRadius(planetSize, layoutScale) {
  return (PLANET_RADIUS[planetSize] || PLANET_RADIUS.Medium) * layoutScale;
}

function getGridLayout(planetCount, width, height) {
  const columns = width < 520 ? 2 : 4;
  const rows = Math.max(1, Math.ceil(planetCount / columns));
  return {
    columns,
    rows,
    left: 0,
    top: 0,
    cellWidth: width / columns,
    cellHeight: height / rows
  };
}


export default class RedCircleScene extends Phaser.Scene {
  async create() {
    this.planetViews = [];
    this.starViews = [];
    this.hoveredPlanet = null;
    this.currentSeed = null;
    this.layoutWidth = 0;
    this.layoutHeight = 0;
    this.setupResponsiveCanvas();
    await this.preparePlanetSheets();
    this.createSpaceBackground();
    this.createPlanetInfoFrame();
    this.createSeedForm();
  }

  setupResponsiveCanvas() {
    this.syncHostSize();
    this.scale.on("resize", this.onCanvasResize, this);
    this.onWindowResize = () => {
      this.syncHostSize();
      this.scale.refresh();
    };
    window.addEventListener("resize", this.onWindowResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off("resize", this.onCanvasResize, this);
      window.removeEventListener("resize", this.onWindowResize);
    });
    this.scale.refresh();
  }

  syncHostSize() {
    const host = this.game.canvas.parentElement;
    const containerWidth = host.parentElement?.clientWidth || host.clientWidth || BASE_CANVAS_WIDTH;
    const width = Math.max(MIN_CANVAS_WIDTH, Math.floor(containerWidth));
    const height = Math.max(MIN_CANVAS_HEIGHT, Math.round(width * BASE_CANVAS_HEIGHT / BASE_CANVAS_WIDTH));
    host.style.width = "100%";
    host.style.maxWidth = "100%";
    host.style.height = `${height}px`;
    host.style.margin = "0";
    host.style.padding = "0";
    host.style.lineHeight = "0";
    host.style.overflow = "hidden";

    const canvas = this.game.canvas;
    canvas.style.display = "block";
    canvas.style.margin = "0";
    canvas.style.verticalAlign = "top";

    const form = document.querySelector("#planet-seed-form");
    if (form) {
      form.style.width = `${host.getBoundingClientRect().width}px`;
    }
  }

  onCanvasResize(gameSize) {
    const width = Math.floor(gameSize.width);
    const height = Math.floor(gameSize.height);
    if (width === this.layoutWidth && height === this.layoutHeight) {
      return;
    }

    this.layoutWidth = width;
    this.layoutHeight = height;
    this.cameras.main.setSize(width, height);
    if (this.starViews) {
      this.createSpaceBackground();
    }
    this.hidePlanetInfo();
    this.clearPlanetHover();

    if (this.currentSeed) {
      this.generateAndDraw(this.currentSeed, false);
    }
  }

  async preparePlanetSheets() {
    this.planetSheets = {};

    for (const key of PLANET_SPRITE_KEYS) {
      const anim = `${key}_spin`;
      let frameCount = 0;
      let contentSize = PLANET_SHEET.frameWidth;

      if (!this.textures.exists(key)) {
        const sheetUrl = new URL(`./assets/${key}.png`, import.meta.url).href;
        const image = await loadImage(sheetUrl);
        const packed = packPlanetSheet(image);
        frameCount = packed.frameCount;
        contentSize = measurePlanetContentSize(image);
        const texture = this.textures.addCanvas(key, packed.canvas);
        texture.setFilter(Phaser.Textures.FilterMode.NEAREST);

        for (let i = 0; i < frameCount; i++) {
          const column = i % packed.columns;
          const row = Math.floor(i / packed.columns);
          texture.add(
            i,
            0,
            column * PLANET_SHEET.frameWidth,
            row * PLANET_SHEET.frameHeight,
            PLANET_SHEET.frameWidth,
            PLANET_SHEET.frameHeight
          );
        }
      } else {
        frameCount = this.textures.get(key).frameTotal - 1;
        contentSize = this.planetSheets[key]?.contentSize || PLANET_SHEET.frameWidth;
      }

      this.planetSheets[key] = { anim, frameCount, contentSize };

      if (!this.anims.exists(anim)) {
        this.anims.create({
          key: anim,
          frames: this.anims.generateFrameNumbers(key, {
            start: 0,
            end: frameCount - 1
          }),
          frameRate: 20,
          repeat: -1
        });
      }
    }
  }

  createSpaceBackground() {
    this.cameras.main.setBackgroundColor("#050814");
    this.starViews.forEach((star) => star.destroy());
    this.starViews = [];

    const width = this.scale.width;
    const height = this.scale.height;
    if (!width || !height) {
      return;
    }
    const starCount = Math.max(60, Math.round(110 * (width * height) / (BASE_CANVAS_WIDTH * BASE_CANVAS_HEIGHT)));
    for (let i = 0; i < starCount; i++) {
      const x = starNoise(i, 1) * width;
      const y = starNoise(i, 2) * height;
      const radius = starNoise(i, 3) > 0.9 ? 2 : 1;
      const color = starNoise(i, 4) > 0.78 ? 0xc9d7ff : 0xffffff;
      const alpha = 0.32 + starNoise(i, 5) * 0.63;
      this.starViews.push(this.add.circle(x, y, radius, color, alpha).setDepth(-1));
    }
  }

  createPlanetInfoFrame() {
    this.infoFrame = this.add.container(0, 0).setVisible(false).setDepth(20);
    this.infoBackground = this.add.rectangle(0, 0, 260, 150, 0x111111, 0.94)
      .setStrokeStyle(2, 0xffffff)
      .setOrigin(0, 0);
    this.infoName = this.add.text(130, 12, "", {
      fontFamily: "sans-serif",
      fontSize: "16px",
      fontStyle: "bold",
      color: "#ffffff",
      align: "center"
    }).setOrigin(0.5, 0);
    this.infoText = this.add.text(12, 40, "", {
      fontFamily: "sans-serif",
      fontSize: "13px",
      color: "#ffffff",
      lineSpacing: 4,
      wordWrap: { width: 236 }
    });
    this.infoTable = this.add.container(0, 0);
    this.infoFrame.add([this.infoBackground, this.infoName, this.infoText, this.infoTable]);
  }

  getRawPlanetInfo(planet) {
    return [
      ["Color", planet.planetColor],
      ["Offset", `[${planet.offset[0]}, ${planet.offset[1]}]`],
      ["Sprite", planet.planetSprite]
    ];
  }

  drawRawInfoTable(planet, startY, frameWidth) {
    this.infoTable.removeAll(true);

    const rows = this.getRawPlanetInfo(planet);
    const cellPadding = 10;
    const rowHeight = 22;
    const tableHeight = rows.length * rowHeight;
    const textStyle = {
      fontFamily: "sans-serif",
      fontSize: "12px",
      color: "#ffffff"
    };

    const labels = rows.map((row) => this.add.text(0, 0, row[0], textStyle));
    const values = rows.map((row) => this.add.text(0, 0, row[1], textStyle));
    const labelColumnWidth = Math.max(...labels.map((label) => label.width)) + cellPadding * 2;
    const valueColumnWidth = Math.max(...values.map((value) => value.width)) + cellPadding * 2;
    const tableWidth = labelColumnWidth + valueColumnWidth;
    const tableX = (frameWidth - tableWidth) / 2;

    const border = this.add.rectangle(tableX, startY, tableWidth, tableHeight, 0x111111, 0)
      .setOrigin(0, 0)
      .setStrokeStyle(1, 0xffffff);
    this.infoTable.add(border);

    rows.forEach((row, index) => {
      const rowY = startY + index * rowHeight;
      if (index > 0) {
        const divider = this.add.rectangle(tableX, rowY, tableWidth, 1, 0xffffff, 0.7).setOrigin(0, 0);
        this.infoTable.add(divider);
      }

      labels[index].setPosition(tableX + cellPadding, rowY + 4);
      values[index].setPosition(tableX + labelColumnWidth + cellPadding, rowY + 4);
      this.infoTable.add([labels[index], values[index]]);
    });

    const columnDivider = this.add.rectangle(tableX + labelColumnWidth, startY, 1, tableHeight, 0xffffff, 0.7).setOrigin(0, 0);
    this.infoTable.add(columnDivider);

    return tableHeight;
  }

  describePlanet(planet) {
    const size = planet.planetSize.toLowerCase();
    const type = planet.planetType.toLowerCase();
    const colorName = PLANET_COLOR_NAMES[planet.planetColor] || planet.planetColor;
    const safetyPhrases = {
      Safe: "considered safe",
      Hazardous: "classified as hazardous",
      "Death World": "classified as a death world",
      "ecological dead zone": "classified as an ecological dead zone"
    };
    const safetyPhrase = safetyPhrases[planet.planetSafety] || `classified as ${planet.planetSafety.toLowerCase()}`;
    const feature = planet.interestingFeatures;
    const featurePhrase = /^(a|an)\s/i.test(feature)
      ? feature.charAt(0).toLowerCase() + feature.slice(1)
      : feature.toLowerCase();

    return `This ${size} ${type} world is ${safetyPhrase}. Its surface is ${colorName}, and it is known for ${featurePhrase}.`;
  }

  showPlanetInfo(planet, x, y, radius) {
    const frameWidth = Math.min(260, this.scale.width - 16);
    this.infoName.setText(planet.planetName);
    this.infoName.setX(frameWidth / 2);
    this.infoText.setText(this.describePlanet(planet));
    this.infoText.setWordWrapWidth(frameWidth - 24);
    this.infoText.setY(12 + this.infoName.height + 8);

    const tableY = this.infoText.y + this.infoText.height + 10;
    const tableHeight = this.drawRawInfoTable(planet, tableY, frameWidth);
    const frameHeight = tableY + tableHeight + 12;
    this.infoBackground.setSize(frameWidth, frameHeight);

    let frameX = x + radius + 12;
    let frameY = y - frameHeight / 2;

    if (frameX + frameWidth > this.scale.width - 8) {
      frameX = x - radius - 12 - frameWidth;
    }

    frameX = Phaser.Math.Clamp(frameX, 8, this.scale.width - frameWidth - 8);
    frameY = Phaser.Math.Clamp(frameY, 8, this.scale.height - frameHeight - 8);
    this.infoFrame.setPosition(frameX, frameY).setVisible(true);
  }

  hidePlanetInfo() {
    this.infoFrame?.setVisible(false);
  }

  clearPlanetHover() {
    if (!this.hoveredPlanet) {
      return;
    }

    const { sprite, label, ring } = this.hoveredPlanet;
    sprite.setScale(sprite.baseScale);
    ring.setVisible(false);
    label.setColor("#ffffff");
    this.hoveredPlanet = null;
  }

  setPlanetHover(sprite, label, ring) {
    this.clearPlanetHover();
    sprite.setScale(sprite.baseScale * 1.12);
    ring.setVisible(true);
    label.setColor("#ffe566");
    this.hoveredPlanet = { sprite, label, ring };
  }

  clearPlanets() {
    this.clearPlanetHover();
    this.hidePlanetInfo();
    this.planetViews.forEach((view) => view.destroy());
    this.planetViews = [];
  }

  drawPlanets(planets) {
    this.clearPlanets();

    const layout = getGridLayout(planets.length, this.scale.width, this.scale.height);
    const layoutScale = getLayoutScale(this.scale.width, this.scale.height);

    planets.forEach((planet, index) => {
      const column = index % layout.columns;
      const row = Math.floor(index / layout.columns);
      const spaceX = layout.left + column * layout.cellWidth + layout.cellWidth / 2;
      const spaceY = layout.top + row * layout.cellHeight + layout.cellHeight / 2;
      const [xOffset, yOffset] = planet.offset;
      const x = spaceX + xOffset;
      const y = spaceY + yOffset;
      const radius = getPlanetRadius(planet.planetSize, layoutScale);
      const color = Phaser.Display.Color.HexStringToColor(planet.planetColor).color;

      const ring = this.add.circle(x, y, radius + 8 * layoutScale, 0xffffff, 0);
      ring.setStrokeStyle(Math.max(2, 3 * layoutScale), 0xffffff);
      ring.setVisible(false);

      const sheet = this.planetSheets[planet.planetSprite];
      const sprite = this.add.sprite(x, y, planet.planetSprite);
      sprite.baseScale = (radius * 2) / sheet.contentSize;
      sprite.setScale(sprite.baseScale);
      sprite.setTint(color);
      sprite.play(sheet.anim);
      const label = this.add.text(x, y + radius + 10 * layoutScale, planet.planetName, {
        fontFamily: "sans-serif",
        fontSize: `${Math.max(13, Math.round(16 * layoutScale))}px`,
        color: "#ffffff",
        backgroundColor: "#000000",
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5, 0);

      const showInfo = () => {
        this.hideInfoTimer?.remove();
        this.setPlanetHover(sprite, label, ring);
        this.showPlanetInfo(planet, x, y, radius);
      };
      const scheduleHide = () => {
        this.hideInfoTimer?.remove();
        this.hideInfoTimer = this.time.delayedCall(60, () => {
          this.clearPlanetHover();
          this.hidePlanetInfo();
        });
      };
      sprite.setInteractive({
        hitArea: new Phaser.Geom.Circle(
          PLANET_SHEET.frameWidth / 2,
          PLANET_SHEET.frameHeight / 2,
          sheet.contentSize / 2
        ),
        hitAreaCallback: Phaser.Geom.Circle.Contains,
        useHandCursor: true
      });
      label.setInteractive({ useHandCursor: true });
      sprite.on("pointerover", showInfo);
      label.on("pointerover", showInfo);
      sprite.on("pointerout", scheduleHide);
      label.on("pointerout", scheduleHide);

      this.planetViews.push(ring, sprite, label);
    });
  }

  createSeedForm() {
    const canvasParent = this.game.canvas.parentElement;
    const host = canvasParent.parentElement;
    const existingForm = host.querySelector("#planet-seed-form");
    if (existingForm) {
      existingForm.remove();
    }

    if (!document.querySelector("#planet-seed-form-style")) {
      const style = document.createElement("style");
      style.id = "planet-seed-form-style";
      style.textContent = [
        "#planet-seed-form input::selection { background:#ffffff; color:#111111; }",
        "#planet-seed-form input::-moz-selection { background:#ffffff; color:#111111; }",
        "#planet-seed-form input:focus { outline:2px solid #ffffff; outline-offset:1px; border-color:#ffffff; }",
        "#planet-seed-form input, #planet-seed-form button { margin:0; height:26px; box-sizing:border-box; vertical-align:middle; }"
      ].join("");
      document.head.appendChild(style);
    }

    const form = document.createElement("form");
    form.id = "planet-seed-form";
    form.style.cssText = [
      "display:flex",
      "flex-direction:row",
      "flex-wrap:wrap",
      "gap:6px 10px",
      "align-items:center",
      "justify-content:center",
      "box-sizing:border-box",
      "margin:0",
      "padding:6px 10px",
      "width:100%",
      "max-width:100%",
      "background:#1a1a1a",
      "color:#f2f2f2",
      "border:1px solid #333333",
      "border-top:none",
      "font-family:sans-serif"
    ].join(";");

    const prompt = document.createElement("p");
    prompt.textContent = "Enter Seed Values:";
    prompt.style.cssText = "margin:0;white-space:nowrap;text-align:center;color:#f2f2f2;font-size:13px;line-height:1.2;";

    const fields = document.createElement("div");
    fields.style.cssText = "display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;";

    const firstInput = document.createElement("input");
    firstInput.id = "planet-seed-first";
    firstInput.type = "text";
    firstInput.inputMode = "numeric";
    firstInput.placeholder = "13";
    firstInput.autocomplete = "off";
    firstInput.required = true;
    firstInput.setAttribute("aria-label", "First number");
    firstInput.style.cssText = "width:72px;height:26px;margin:0;padding:3px 6px;font-size:14px;line-height:1.2;box-sizing:border-box;vertical-align:middle;background:#111111;color:#f2f2f2;border:1px solid #444444;";
    restrictToNumbers(firstInput);

    const secondInput = document.createElement("input");
    secondInput.id = "planet-seed-second";
    secondInput.type = "text";
    secondInput.inputMode = "numeric";
    secondInput.placeholder = "7";
    secondInput.autocomplete = "off";
    secondInput.required = true;
    secondInput.setAttribute("aria-label", "Second number");
    secondInput.style.cssText = "width:72px;height:26px;margin:0;padding:3px 6px;font-size:14px;line-height:1.2;box-sizing:border-box;vertical-align:middle;background:#111111;color:#f2f2f2;border:1px solid #444444;";
    restrictToNumbers(secondInput);

    fields.append(firstInput, secondInput);

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;gap:6px;justify-content:center;align-items:center;";

    const button = document.createElement("button");
    button.type = "submit";
    button.textContent = "Generate";
    button.style.cssText = "height:26px;margin:0;padding:3px 10px;font-size:14px;line-height:1.2;box-sizing:border-box;vertical-align:middle;cursor:pointer;background:#2b2b2b;color:#f2f2f2;border:1px solid #555555;";

    const randomButton = document.createElement("button");
    randomButton.type = "button";
    randomButton.textContent = "Random";
    randomButton.style.cssText = "height:26px;margin:0;padding:3px 10px;font-size:14px;line-height:1.2;box-sizing:border-box;vertical-align:middle;cursor:pointer;background:#2b2b2b;color:#f2f2f2;border:1px solid #555555;";

    actions.append(button, randomButton);
    form.append(prompt, fields, actions);
    canvasParent.after(form);
    this.syncHostSize();

    this.generateAndDraw = (seed, log = true) => {
      this.currentSeed = seed;
      const pcgData = new PCGData();
      const planets = pcgData.generatePlanets(seed, this.scale.width, this.scale.height);

      if (log) {
        console.log("Generating planets with seed:", seed);
        planets.forEach((planet, index) => {
          console.log(`Planet ${index + 1}:`, planet);
        });
      }

      this.drawPlanets(planets);
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const seed = parseSeed(firstInput.value, secondInput.value);

      if (!seed) {
        console.log("Please enter two numbers for the seed.");
        return;
      }

      this.generateAndDraw(seed);
    });

    randomButton.addEventListener("click", () => {
      const seed = createRandomSeed();
      firstInput.value = String(seed[0]);
      secondInput.value = String(seed[1]);
      this.generateAndDraw(seed);
    });

    const initialSeed = createRandomSeed();
    firstInput.value = String(initialSeed[0]);
    secondInput.value = String(initialSeed[1]);
    this.generateAndDraw(initialSeed);
  }
}
