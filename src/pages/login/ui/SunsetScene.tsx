/** Decorative sunset landscape for the login screen. Purely visual, hidden from screen readers. */
export function SunsetScene() {
  return (
    <svg
      viewBox="0 0 630 770"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#85587a" />
          <stop offset="0.12" stopColor="#c08088" />
          <stop offset="0.3" stopColor="#f2aa86" />
          <stop offset="0.5" stopColor="#f8d391" />
          <stop offset="0.66" stopColor="#f4b48c" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.55" stopColor="#fff6d6" />
          <stop offset="1" stopColor="#fff6d6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cliff" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d78c4" />
          <stop offset="0.45" stopColor="#b6a8de" />
          <stop offset="1" stopColor="#5b5590" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c99aa6" />
          <stop offset="0.35" stopColor="#c9bfe6" />
          <stop offset="1" stopColor="#8b82bf" />
        </linearGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a72b4" />
          <stop offset="1" stopColor="#2f2c58" />
        </linearGradient>
      </defs>

      <rect width="630" height="770" fill="url(#sky)" />
      <circle cx="30" cy="290" r="130" fill="url(#sun)" opacity="0.9" />
      <circle cx="30" cy="290" r="78" fill="#fff3cc" />

      {/* distant hills */}
      <path
        d="M0 470 L70 440 L190 478 L330 452 L470 410 L630 440 L630 520 L0 520 Z"
        fill="#35335f"
      />
      <path
        d="M0 482 L120 462 L260 490 L360 472 L630 500 L630 540 L0 540 Z"
        fill="#f3b08a"
        opacity="0.9"
      />

      {/* water */}
      <rect x="0" y="505" width="630" height="130" fill="url(#water)" />
      <path
        d="M0 548 H300 M40 566 H360 M0 590 H240"
        stroke="#e8cfe0"
        strokeWidth="2"
        opacity="0.6"
      />

      {/* cliff */}
      <path
        d="M150 440 C260 410 420 410 520 420 C580 424 610 430 630 440 L630 560 C590 590 540 600 500 640 C470 690 440 740 420 770 L250 770 C300 700 340 650 330 610 C300 570 220 520 150 440 Z"
        fill="url(#cliff)"
      />
      <path
        d="M230 455 C320 438 430 436 520 444 C470 452 380 462 300 480 C265 484 245 470 230 455 Z"
        fill="#e4def5"
        opacity="0.7"
      />

      {/* dark bushes */}
      <g fill="#14122c">
        <path d="M205 430 C200 392 250 380 292 392 C318 400 322 424 330 438 Z" />
        <path d="M540 446 C540 392 590 372 630 390 L630 446 Z" />
      </g>
      <g stroke="#14122c" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M318 410 C320 385 338 372 352 366" />
        <path d="M326 400 C340 396 352 386 362 380" />
        <path d="M335 388 C334 376 340 368 348 362" />
      </g>
      <g fill="#14122c">
        <ellipse cx="352" cy="364" rx="6" ry="4" />
        <ellipse cx="362" cy="378" rx="6" ry="4" />
        <ellipse cx="346" cy="357" rx="5" ry="3.5" />
      </g>
      <path d="M600 355 q16 -6 30 4 v32 q-18 -2 -30 -36 Z" fill="#14122c" />

      {/* foreground */}
      <path
        d="M0 640 C110 600 220 620 310 660 C380 690 470 700 630 690 L630 770 L0 770 Z"
        fill="url(#ground)"
      />

      {/* bare trees */}
      <g stroke="#1b1838" strokeLinecap="round" fill="none">
        <g strokeWidth="3">
          <path d="M250 740 V590 M250 650 L228 622 M250 625 L272 598 M250 690 L226 668 M250 672 L276 646" />
          <path d="M320 745 V560 M320 640 L292 600 M320 600 L346 566 M320 690 L292 660 M320 670 L352 636" />
          <path d="M395 750 V600 M395 660 L372 628 M395 630 L418 602 M395 700 L370 676" />
          <path d="M465 745 V640 M465 690 L446 664 M465 668 L486 646" />
          <path d="M175 760 V690 M175 720 L162 702 M175 705 L190 690" />
        </g>
        <g strokeWidth="1.5" opacity="0.8">
          <path d="M228 622 l-10 -10 M272 598 l10 -12 M226 668 l-10 -8 M276 646 l12 -6" />
          <path d="M292 600 l-10 -12 M346 566 l10 -10 M292 660 l-12 -6 M352 636 l12 -8" />
        </g>
      </g>

      {/* soft vignette so the caption stays readable */}
      <rect y="560" width="630" height="210" fill="#1c1a3a" opacity="0.18" />
    </svg>
  );
}
