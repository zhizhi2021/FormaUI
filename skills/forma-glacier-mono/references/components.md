# Forma public API

Import named exports from `./components/forma` inside `src/`.

## foundations

- `FormaHeading` — Render a heading with a consistent type scale
- `FormaText` — Style body and supporting text
- `FlatCard` — Group content with a title, action and footer
- `FormaGrid` — Arrange responsive columns
- `FormaSection` — Group a titled section and its content
- `FormaSplit` — Pair panels at a fixed ratio
- `FormaStack` — Space a sequence of elements
- `FlatDivider` — Separate adjacent content
- `FlatKbd` — Label a keyboard shortcut
- `StatusBadge` — Show a semantic state with optional dot
- `FlatSkeleton` — Reserve space while content loads
- `FormaLoader` — Indicate indeterminate work
- `FormaViewTransition` — Animate directional forward, back, or fade view transitions on key change
- `FormaStaggerItem` — Apply staggered card and list entrance delays with crisp easing

## sculpted

- `NotchCard` — Carve a recess for a corner action
- `FolderTabsCard` — Switch content with folder tabs
- `LiquidBridgeCard` — Join two surfaces with a curved bridge
- `TicketPassCard` — Frame a pass with ticket cutouts
- `SculptedAccordion` — Expand and collapse grouped details
- `CornerDockCard` — Nest controls in a corner dock
- `ArchDockCard` — Frame a dock with an arch
- `LShapeBentoCard` — Fit panels into an L-shaped layout
- `StampEdgeCard` — Give a panel a perforated edge
- `SquircleDialCard` — Frame a dial in a rounded square
- `TriBridgeCluster` — Link three elements with curved connectors
- `RibbonNotchCard` — Integrate a ribbon into a recessed edge
- `SplitPillCard` — Divide a capsule into two regions
- `BookmarkTabCard` — Mark a card with a bookmark tab
- `VaultFolderStack` — Layer folders to organize collections
- `SculptedCornerMotif` — Add an animated edge-bleeding geometric corner accent to a card
- `SculptedVoucherPass` — Display a kinetic perforated voucher pass with shimmer sweep
- `SculptedRadarBeacon` — Show an online pulsing or offline dashed circular node beacon
- `SculptedIdentityShield` — Render a biometric shield emblem with counter-rotating orbital rings
- `SculptedScanReceipt` — Render a floating receipt glyph with a live scan beam
- `SculptedActivityBubble` — Render a support chat beacon with animated bouncing dots

## forms

- `PillButton` — Trigger an action with optional loading feedback
- `SegmentedControl` — Select one of several inline options
- `SculptedSwitch` — Toggle a binary preference
- `FlatInput` — Collect single-line text with help or error text
- `FlatSlider` — Select a scalar value
- `FlatSelect` — Choose an option from a dropdown
- `SculptedCheckbox` — Toggle a selection independently
- `SculptedRadioGroup` — Choose one labeled option
- `FlatTagInput` — Edit a set of text tags
- `SculptedFileDropzone` — Accept dropped or selected files
- `FlatOtpInput` — Enter a multi-digit verification code
- `FlatRating` — Collect a rating
- `FlatCopyPill` — Copy a value to the clipboard
- `FlatSplitButton` — Pair a primary action with alternatives
- `SculptedColorSwatch` — Display selectable color samples
- `FlatRangeSlider` — Set lower and upper bounds
- `SculptedNumberInput` — Adjust a number in steps
- `CapsuleToggleGroup` — Toggle capsule-shaped choices
- `SculptedDateRange` — Choose a date interval
- `FlatMentionInput` — Insert mentions into text
- `FlatFilterBar` — Combine search and filter controls
- `FlatTextarea` — Collect multiline text
- `FlatPasswordInput` — Enter a password with visibility control
- `FlatMultiSelect` — Choose several dropdown options
- `FlatTimePicker` — Select a time of day
- `FlatColorPicker` — Pick a color value
- `FlatTransfer` — Move items between lists

## data

- `PillBarChart` — Compare weekly and monthly bar series
- `SegmentedRingCard` — Show proportions in a segmented ring
- `RollingCounter` — Animate changes to a numeric total
- `SculptedCalendarStrip` — Browse dates with event markers
- `FlatDataTable` — Render typed rows and sortable columns
- `SculptedTimeline` — Order events chronologically
- `SculptedProgressRing` — Show circular completion
- `SculptedEmptyState` — Explain an empty result and next action
- `SculptedMetricBar` — Compare metrics along a track
- `SculptedSparklineCard` — Pair a metric with a compact trend
- `SculptedHeatmap` — Encode intensity in a cell grid
- `FlatCompareCard` — Compare values side by side
- `SculptedRadialBar` — Compare metrics on circular tracks
- `SculptedKanbanLane` — Group task cards by stage
- `SculptedTreeView` — Expand a hierarchy of nodes
- `FlatCodeBlock` — Display formatted source text
- `SculptedGaugeBar` — Position a reading on a gauge
- `FlatDiffViewer` — Compare removed and added lines
- `FlatDescriptionList` — Pair field labels with values
- `FlatProgressBar` — Show linear completion
- `FlatQrCode` — Render an offline-capable local ISO-18004 scannable QR code
- `AnimatedMetric` — Smoothly animate currency, byte, or count transitions with tabular numerals

## navigation

- `SculptedStepper` — Indicate the active workflow step
- `FlatPagination` — Navigate result pages
- `SculptedBreadcrumb` — Trace the current hierarchy
- `StepPillDock` — Navigate steps in a capsule dock
- `NotchedFabDock` — Place a floating action in a navigation recess
- `FlatSidebarNav` — Navigate grouped sidebar links
- `FlatResizableSplit` — Resize adjacent panes
- `FlatBackToTop` — Return to the start of a scroll area

## overlays

- `FlatSheet` — Present actions in a bottom dialog
- `FlatToastViewport` — Render transient toast messages
- `FlatTooltip` — Explain a focused or hovered control
- `FlatCommandPalette` — Search and execute commands
- `FlatPopoverMenu` — Anchor a menu to its trigger
- `FlatAlertBanner` — Announce an inline warning or update
- `FlatDrawer` — Reveal a side panel
- `SculptedNotificationCenter` — Browse notifications
- `FlatConfirmDialog` — Request confirmation before acting
- `FlatModal` — Present a modal task
- `FlatContextMenu` — Offer contextual actions on right click
- `FlatHoverCard` — Preview details beside a trigger
- `FormaLoadingOverlay` — Cover a busy region with a loader

## media

- `WaveformBar` — Visualize an audio waveform
- `FlatAvatar` — Identify a person by picture or initials
- `SculptedAvatarStack` — Group overlapping participant avatars
- `PillCarousel` — Browse a slide collection
- `SculptedMediaPlayer` — Control media playback
- `FlatImageLightbox` — Inspect an enlarged image
- `FormaIllustration` — Render a named vector scene
- `SculptedGlobeCard` — Render a draggable 3D real-continent micro-dot rotating Earth globe
- `SculptedWorldDotMap` — Render a spring-physics world dot-matrix map with breathing zones and hub markers
- `SculptedInfinityCard` — Render a 3D micro-dot flowing infinity ribbon with orbiting signal beads
- `SculptedWaveFieldCard` — Render a 3D undulating micro-dot wave topography canvas with hover ripple lift
- `SculptedMagneticDock` — Magnify hovered dock icons and neighbors along a smooth proximity curve
- `SculptedFlipCounter` — Animate numeric updates with pure-flat split-flap digit tiles
- `SculptedMarqueeStrip` — Stream seamless infinite status or feature pills with hover pause
- `SculptedMorphButton` — Morph a pill button cleanly across idle, loading, success, and error states
- `SculptedOrbitDeck` — Cycle through a 3-layer pure-flat tonal stacked card deck by click or arrow keys
- `SculptedHoldButton` — Require press-and-hold fill sweep to confirm critical actions without a modal
- `SculptedBentoReveal` — Glide a pure-flat front shutter curtain up on hover or click to reveal secondary content
- `SculptedEqualizerCard` — Display a multi-bar harmonic equalizer with live load presets
- `SculptedStepRibbon` — Expand the active step pill smoothly while compacting sibling steps
- `SculptedPulseTimeline` — Stream live events with animated top-insertion and status filtering
- `SculptedDialKnob` — Adjust numeric values with a tactile SVG rotary dial supporting drag, arrows, and presets
- `SculptedSpeedometerArc` — Visualize live load on a semicircle gauge with a spring-damped rotating needle
- `SculptedExpandableSearch` — Expand a compact pill into a full search bar with quick suggestion pills
- `SculptedReactionBar` — Toggle geometric reaction pills with spring pop and floating +1 feedback
- `SculptedSpotlightGrid` — Highlight the hovered or focused bento tile while softly dimming siblings without shadows
- `SculptedTypewriterBanner` — Cycle kinetic typewriter headlines with a blinking pill caret and pause/next controls
- `SculptedScratchReveal` — Wipe away a pure-flat foil curtain by click or swipe to unveil a secret code
- `SculptedLiveBadgeTicker` — Rotate single-line status or changelog announcements vertically with hover pause
- `SculptedElasticTabs` — Slide a ResizeObserver-measured spring underline bar cleanly beneath active tabs
- `SculptedSignalMatrix` — Inspect 24-slot service uptime bars and trigger a staggered wave ping scan
- `SculptedRadarScanner` — Scan concentric pure-flat SVG radar targets with clickable telemetry blips
- `SculptedCountdownFlip` — Tick down days, hours, minutes, and seconds on split-flap mechanical cards
- `SculptedSegmentedMeter` — Click or step through a 20-segment pure-flat energy bar with semantic load zones
- `SculptedPriorityBoard` — Reorder priority items up or down with rank badges and spring-pop feedback
- `SculptedFloatingToolbar` — Reveal a rising kinetic bulk-action capsule when selectable items are checked

## rewards

- `SculptedPricingCard` — Present a plan and its benefits
- `SculptedCreditCard` — Display payment card details
- `SculptedCouponCard` — Present a redeemable offer
- `SculptedCheckInStreak` — Track consecutive daily check-ins
- `SculptedReferralCard` — Share an invitation and its reward
- `SculptedGiftPackCard` — Show gift milestones and progress
- `SculptedPromoBanner` — Highlight a timed campaign and call to action

## hooks

- `useFormaTheme` — Persist accent and light or dark mode on the document
- `useFormaToast` — Manage toast items for FlatToastViewport
