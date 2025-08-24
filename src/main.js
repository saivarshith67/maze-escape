import './style.css'
import Phaser from 'phaser'

const sizes = {
    width: 640,
    height: 360
}

const speedDown = 300

class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene')
        this.player
        this.playerSpeed = speedDown + 50
        this.cursor

        // Modified dungeon with wider corridors and more open spaces
        this.dungeon = [
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
            [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
            [1, 0, 0, 0, 1, 0, 0, 4, 0, 0, 0, 0, 4, 0, 1, 0, 0, 0, 0, 1],
            [1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 1],
            [1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 2, 1],
            [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
            [1, 0, 0, 0, 1, 0, 0, 0, 4, 0, 0, 0, 4, 0, 1, 0, 0, 0, 0, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
            [1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 7, 1],
            [1, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        ]

        this.cellSize = 32
    }

    preload() {
        this.load.image('floor', 'assets/tilesets/floor.png')
        this.load.image('wall', 'assets/tilesets/wall.png')
        this.load.image('lava', 'assets/tilesets/lava.png')
        this.load.image('player', 'assets/sprites/player.png')
        this.load.image('torch', 'assets/tilesets/torch.png')
        this.load.image('door', 'assets/tilesets/door.png')
    }

    create() {
        // Calculate dungeon dimensions
        const dungeonWidth = this.dungeon[0].length * this.cellSize
        const dungeonHeight = this.dungeon.length * this.cellSize
        
        // Set world bounds first
        this.physics.world.setBounds(0, 0, dungeonWidth, dungeonHeight)
        
        this.createDungeon()

        // Player - positioned in a more open starting area
        this.player = this.physics.add.sprite(96, 64, 'player').setOrigin(0.5, 1)
        this.player.setSize(24, 24) // Make player hitbox slightly smaller for easier navigation
        this.player.setCollideWorldBounds(true)

        // Collisions
        this.physics.add.collider(this.player, this.walls)
        this.physics.add.collider(this.player, this.lava, () => {
            console.log("🔥 Player hit lava!")
            this.scene.restart()
        })

        // Door overlap (win condition)
        this.physics.add.overlap(this.player, this.door, () => {
            console.log("🎉 You reached the door! Level complete!")
            this.scene.restart()
        })

        // Controls
        this.cursor = this.input.keyboard.createCursorKeys()

        // Camera follow player
        this.cameras.main.setBounds(0, 0, dungeonWidth, dungeonHeight)
        this.cameras.main.startFollow(this.player, true, 0.08, 0.08)
    }

    createDungeon() {
        this.walls = this.physics.add.staticGroup()
        this.lava = this.physics.add.staticGroup()

        for (let row = 0; row < this.dungeon.length; row++) {
            for (let col = 0; col < this.dungeon[row].length; col++) {
                const x = col * this.cellSize + this.cellSize / 2
                const y = row * this.cellSize + this.cellSize / 2
                const cell = this.dungeon[row][col]

                // Add floor tiles for all non-wall spaces
                if (cell !== 1) {
                    this.add.image(x, y, 'floor')
                }

                switch (cell) {
                    case 1: // Wall
                        this.walls.create(x, y, 'wall')
                        break
                    case 2: // Lava
                        this.lava.create(x, y, 'lava')
                        break
                    case 3: // Door (goal)
                        this.door = this.physics.add.staticImage(x, y, 'door')
                        break
                    case 4: // Torch with lighting effect
                        this.add.image(x, y, 'torch')
                        const light = this.add.circle(x, y, 80, 0xFFD700, 0.1)
                        this.tweens.add({
                            targets: light,
                            alpha: { from: 0.05, to: 0.2 },
                            duration: 800 + Math.random() * 1200,
                            yoyo: true,
                            repeat: -1,
                            ease: 'Sine.easeInOut'
                        })
                        break
                    case 7: // Special item/treasure
                        const treasure = this.add.circle(x, y, 8, 0xFFD700)
                        this.tweens.add({
                            targets: treasure,
                            scaleX: { from: 0.8, to: 1.2 },
                            scaleY: { from: 0.8, to: 1.2 },
                            duration: 1000,
                            yoyo: true,
                            repeat: -1,
                            ease: 'Sine.easeInOut'
                        })
                        break
                }
            }
        }
    }

    update() {
        const { up, down, left, right } = this.cursor
        let velocityX = 0
        let velocityY = 0

        if (left.isDown) velocityX = -1
        else if (right.isDown) velocityX = 1

        if (up.isDown) velocityY = -1
        else if (down.isDown) velocityY = 1

        // Normalize diagonal movement and apply velocity
        if (velocityX !== 0 && velocityY !== 0) {
            const normalizedSpeed = this.playerSpeed * 0.707
            this.player.setVelocity(velocityX * normalizedSpeed, velocityY * normalizedSpeed)
        } else {
            this.player.setVelocity(velocityX * this.playerSpeed, velocityY * this.playerSpeed)
        }
    }
}

const config = {
    type: Phaser.WEBGL,
    width: sizes.width,
    height: sizes.height,
    canvas: document.getElementById("gameCanvas"),
    physics: {
        default: 'arcade',
        arcade: {
            debug: false
        }
    },
    scene: [GameScene]
}

const game = new Phaser.Game(config)