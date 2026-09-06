// Helper function to generate HowTo schema for tutorial guides

export interface HowToStep {
  name: string;
  description: string;
}

export function getHowToSchema(
  guideName: string,
  description: string,
  steps: HowToStep[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: guideName,
    description: description,
    totalTime: 'PT10M',
    estimatedCost: {
      '@type': 'PriceSpecification',
      priceCurrency: 'INR',
      price: '0',
    },
    tool: {
      '@type': 'HowToTool',
      name: 'KbSnap.in',
    },
    step: steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.description,
    })),
  };
}

// Tutorial guides with their steps
export const TUTORIAL_GUIDES: Record<string, HowToStep[]> = {
  'how-to-scan-signature': [
    {
      name: 'Prepare Your Signature',
      description: 'Write your signature in black ink on white paper (same ink you\'ll use on exam day).',
    },
    {
      name: 'Set Up Lighting',
      description: 'Place the paper under a bright lamp or window in daylight to ensure proper lighting.',
    },
    {
      name: 'Position Your Camera',
      description: 'Open your camera app, align your phone perpendicular to the signature so it fills the viewfinder with a 1cm margin.',
    },
    {
      name: 'Capture the Image',
      description: 'Take the photo and review for clarity and contrast.',
    },
    {
      name: 'Adjust on KbSnap',
      description: 'Upload to kbsnap.in and adjust brightness, contrast, or signature cleanup threshold as needed.',
    },
  ],
  'live-photo-capture-guide': [
    {
      name: 'Prepare Your Lighting Setup',
      description: 'Use natural window light or a desk lamp positioned to the side for even illumination.',
    },
    {
      name: 'Choose Your Background',
      description: 'Position yourself against a plain white or light background.',
    },
    {
      name: 'Frame Your Face',
      description: 'Center your face in the frame so your head fills about 2/3 of the image.',
    },
    {
      name: 'Take the Selfie',
      description: 'Take the photo, ensuring your eyes are clearly visible and your face is straight (not tilted).',
    },
    {
      name: 'Process on KbSnap',
      description: 'Upload to kbsnap.in, crop to your exam\'s dimensions, and adjust brightness if needed.',
    },
  ],
};
