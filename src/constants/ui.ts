export const BUBBLE_DEFAULTS = {
	x: 1.23,
	y: 1.74,
	z: 1.44,
	width: 297,
	text: "Hello! Let's build something together :)",
	text2: "Curious what we're all about?",
	textOffsetX: 0,
	textOffsetY: 24,
	fontSize: 24
}

export const BUBBLE2_DEFAULTS = {
	x2: -2.1,
	y2: 2.65,
	z2: 2.00,
	width2: 246,
	text2: "Hi I'm bobbl3",
	text3: "Let's create",
	textOffsetX2: 3,
	textOffsetY2: -24,
	fontSize2: 30
}

export const BUBBLE3_DEFAULTS = {
	x3: -2.07,
	y3: 1.58,
	z3: 1.50,
	width3: 229,
	text4: "Ready to start?",
	text5: "Let's dive deeper!",
	textOffsetX3: -1,
	textOffsetY3: 21,
	fontSize3: 31
}

export const NARUTO_RUN_DEFAULTS = {
	// Enable/disable
	enabled: true, // Enable arm animation by default
	
	// Detection settings
	velocityThreshold: 0.01, // Lower = more sensitive
	idleDelay: 0.0, // Delay before returning to idle (seconds)
	
	// Arm rotation angles
	armAngleX: 0.20, // Backward arm rotation (positive = back)
	armAngleZ: 0.10, // Inward arm rotation for natural pose
	
	// Animation timing
	transitionDuration: 0.1, // Total transition time (seconds)
	lerpSpeed: 0.20, // Speed of arm movement (higher = faster)
	returnLerpSpeed: 0.06, // Speed of return to idle (higher = faster)
	
	// Easing settings
	useEasing: true, // Enable cubic easing
	easingStrength: 0.8, // Easing curve intensity
}

export const ANTENNA_DEFAULTS = {
	// Enable/disable
	enabled: false, // Disable antenna animation by default
	
	// Detection settings
	velocityThreshold: 0.01, // Lower = more sensitive
	idleDelay: 0.0, // Delay before returning to idle (seconds)
	
	// Antenna rotation angles
	antennaAngleX: 0.25, // Backward antenna rotation (positive = back)
	antennaAngleY: 0.05, // Side antenna rotation
	antennaAngleZ: 0.0, // Twist rotation
	
	// Animation timing
	transitionDuration: 0.12, // Total transition time (seconds)
	lerpSpeed: 0.18, // Speed of antenna movement (higher = faster)
	returnLerpSpeed: 0.04, // Speed of return to idle (higher = faster)
	
	// Easing settings
	useEasing: true, // Enable cubic easing
	easingStrength: 0.75, // Easing curve intensity
}

// Clickable hit-box that sits near the robot to capture clicks/taps
export const CLICK_BOX_DEFAULTS = {
	// Local-space offset relative to the robot group
	x: -0.45,
	y: 1.5,
	z: -1,
	// Screen-space size in pixels (Html overlay)
	width: 260,
	height: 310,
	// Optional outline for debugging placement
	outline: false
}

// Optional per-section overrides for the click area. Only define sections you want
// to override; others will use CLICK_BOX_DEFAULTS.
export const CLICK_BOX_SECTIONS: Record<string, { x: number; y: number; z: number; width: number; height: number }> = {
	home: { x: -0.45, y: 1.5, z: -1.0, width: 260, height: 310 },
	about: { x: 0.62, y: 1.14, z: -1.0, width: 260, height: 417 }
}