/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

// Share-preview card shown when the site is linked in iMessage, Slack,
// Instagram DMs, email, etc. It is a real screenshot of the live hero
// (og-hero.jpg, taken at 1440x760 @2x with the nav, paragraph and buttons
// hidden) with a cream strip along the bottom carrying the subtitle and
// address. Retake the screenshot if the hero design changes.
export const alt = 'AI Advanced Gen — AI systems that run your business';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const STRIP_HEIGHT = 130;

export default async function OpengraphImage() {
  const hero = await readFile(join(process.cwd(), 'src/app/og-hero.jpg'));
  const heroSrc = `data:image/jpeg;base64,${hero.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: '#FAF9F6',
          overflow: 'hidden',
        }}
      >
        {/* Hero screenshot, cropped to the headline + particles */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroSrc}
          width={1440}
          height={760}
          alt=""
          style={{ position: 'absolute', left: -68, top: -70 }}
        />

        {/* Fade from the screenshot into the bottom strip */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: STRIP_HEIGHT,
            height: 90,
            display: 'flex',
            backgroundImage: 'linear-gradient(to bottom, rgba(250,249,246,0), #FAF9F6)',
          }}
        />

        {/* Bottom strip */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: STRIP_HEIGHT,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 80px',
            background: '#FAF9F6',
            borderTop: '2px solid #B8973F',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                fontSize: 27,
                color: '#182742',
                lineHeight: 1.3,
              }}
            >
              Websites, AI agents, automation and marketing, built to scale.
            </div>
            <div
              style={{
                display: 'flex',
                marginTop: 8,
                fontSize: 22,
                letterSpacing: 3,
                textTransform: 'uppercase',
                color: '#8A6D28',
              }}
            >
              AI Advanced Gen · aiadvancedgen.com
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              flexShrink: 0,
              whiteSpace: 'nowrap',
              marginLeft: 24,
              padding: '14px 30px',
              background: '#B8973F',
              color: '#182742',
              fontSize: 24,
              borderRadius: 999,
            }}
          >
            Start a Project
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
