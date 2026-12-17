import * as Phaser from "https://cdn.jsdelivr.net/npm/phaser@3/dist/phaser.esm.js";

export default class RedCircleScene extends Phaser.Scene {
  create() {
    this.add.circle(400, 300, 80, 0xff0000);
  }
}