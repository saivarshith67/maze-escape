import './style.css'
import Phaser, {Physics} from 'phaser'

const sizes = {
    width: 1920,
    height: 1080
}

const speedDown = 300

class GameScene extends Phaser.Scene {
    constructor(parameters) {
        super(parameters)
        this.player
        this.playerSpeed = speedDown + 50
        this.cursor
    }

    preload() {
        this.load.image('character', 'assets/sprites/character.png')
        this.load.image('background', 'assets/tilesets/background_n.png')
        this.load.image('player', 'assets/sprites/character.png')
    }

    create() {
        this.add.image(0, 0, 'background').setOrigin(0, 0)
        
        // Create physics-enabled player sprite instead of regular image
        this.player = this.physics.add.sprite(250, 450, 'player').setOrigin(0.5, 1)
        
        // Optional: prevent player from going out of world bounds
        this.player.setCollideWorldBounds(true)
        
        this.cursor = this.input.keyboard.createCursorKeys()
    }

    update() {
        const { up, down, left, right } = this.cursor

        // Calculate movement direction
        let velocityX = 0
        let velocityY = 0

        if (left.isDown) {
            velocityX = -1
        } else if (right.isDown) {
            velocityX = 1
        }

        if (up.isDown) {
            velocityY = -1
        } else if (down.isDown) {
            velocityY = 1
        }

        // Normalize diagonal movement
        if (velocityX !== 0 && velocityY !== 0) {
            // When moving diagonally, multiply by 0.707 (approximately 1/√2)
            // This keeps the total speed consistent
            const normalizedSpeed = this.playerSpeed * 0.707
            this.player.setVelocityX(velocityX * normalizedSpeed)
            this.player.setVelocityY(velocityY * normalizedSpeed)
        } else {
            // When moving in a single direction, use full speed
            this.player.setVelocityX(velocityX * this.playerSpeed)
            this.player.setVelocityY(velocityY * this.playerSpeed)
        }
    }
}

const config = {
    type: Phaser.WEBGL,
    width: sizes.width,
    height: sizes.height,
    // canvas: gameCanvas, // Comment this out if gameCanvas is not defined
    physics: {
        default: 'arcade',
        arcade: {
            // gravity: { y: speedDown },
            debug: true
        }
    },
    scene: [GameScene]
}

const game = new Phaser.Game(config)