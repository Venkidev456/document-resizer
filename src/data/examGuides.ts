// Long-form, original guidance for the highest-traffic exam pages, rendered on /resize/[examId].
// Keep every figure consistent with exam-specs-v2.json and spec-verification.json, and point to the
// official notice rather than restating it. Each entry must stay at 250+ words (see examGuides.test.ts).

export interface ExamGuideSection {
  heading: string;
  paragraphs: string[];
}

export const EXAM_GUIDES: Record<string, ExamGuideSection[]> = {
  'ssc-cgl': [
    {
      heading: 'How the SSC CGL upload works now',
      paragraphs: [
        'The way SSC collects your picture has changed. Under the 2026 CGL notice, the photograph is taken live with your webcam or phone camera while you fill in the form, so most candidates no longer upload a photo file at all. The file you still have to prepare is the signature, and that is where most last-minute problems happen.',
        'The signature has to be a JPEG between 10KB and 20KB, about 6 cm wide and 2 cm high. Both limits matter. Many candidates compress a scan as far as it will go and end up with a 6KB file, which the portal rejects in the same way as an oversized one. KbSnap’s signature step starts at 708×236 pixels, which is 6×2 cm at 300 DPI, and aims for a file inside the 10–20KB window, so you can see the final size before you download.',
      ],
    },
    {
      heading: 'Getting a clean signature on a phone',
      paragraphs: [
        'Sign with a black or dark blue pen on plain white paper, and make the signature large enough to fill most of the box. A small signature in the middle of a big white area is what SSC calls a miniature signature, and it is a common reason for rejection. Photograph the page in daylight without flash, holding the phone flat so the paper does not look like a trapezium.',
        'After you upload, crop close to the ink and leave “Clean paper background” switched on. It turns grey paper and shadows white, which also helps the file land inside the KB range. If the result says the file is under 10KB, lower the cleanup threshold or switch cleanup off so a little paper texture is kept; if it is over 20KB, crop tighter around the ink.',
      ],
    },
    {
      heading: 'Before you submit',
      paragraphs: [
        'Open the downloaded file once on your phone to check that it is sharp and readable. If the form does ask you for a photo file, use the photo step on this page, but follow the live-capture instructions first: no cap, mask or spectacles, and a plain background behind you. Specs can change between cycles, so compare the sizes with the notice you are applying under.',
      ],
    },
  ],
  upsc: [
    {
      heading: 'Preparing UPSC photo and signature files',
      paragraphs: [
        'UPSC applications are filled in on the commission’s online portal, and the photo and signature you upload there are reused on your admit card and checked at the exam centre and the interview. That makes a clear, recent, correctly framed photo more important than squeezing the file down to the smallest possible size.',
        'KbSnap’s starting preset for UPSC is a square 400×400 pixel photo of 20–300KB and a 400×400 pixel signature of 20–100KB. These presets have not yet been checked against the latest notice, so read the photo and signature section of the notification you are applying under and change the width, height or KB limit on this page if your notice differs. The tool keeps the pixel size you enter and only adjusts compression to reach the KB range.',
      ],
    },
    {
      heading: 'Photo tips that avoid a mismatch later',
      paragraphs: [
        'Use a recent colour photo with your face in the centre, both ears visible where possible, and a light, plain background. Avoid sunglasses, caps and heavy filters. Because the same picture follows you through every stage, the person checking your identity at the centre or the interview board should recognise you from it straight away.',
        'If your notification asks for your name and the date the photo was taken to be printed on the photo, use the add-name-and-date tool linked on this page so the text is placed cleanly below the face instead of being written by hand on a print.',
      ],
    },
    {
      heading: 'Signature and final checks',
      paragraphs: [
        'Sign on white paper with a dark pen, crop tightly around the ink and keep the background cleanup on. A signature that fills the frame stays readable even after compression. Before you submit, open both files on your phone, check the dimensions and size shown in the result panel, and keep a copy saved in case you need to edit the form later.',
      ],
    },
  ],
  'neet-ug': [
    {
      heading: 'What the NEET UG 2026 bulletin asks for',
      paragraphs: [
        'The NTA information bulletin for NEET (UG) 2026 sets file size limits but does not fix a pixel size. The photo can be colour or black and white, must be a JPG between 10KB and 200KB, and must show your face, without a mask and with both ears visible, covering about 80% of the picture on a white background. The signature must be a JPG between 10KB and 100KB, and the left- and right-hand finger and thumb impressions are separate JPG uploads of 10–200KB each.',
        'Because no exact pixel size is required, KbSnap uses a 275×354 pixel passport-shaped photo and a 275×118 pixel signature. These are small enough to upload quickly on a mobile connection and large enough to stay sharp on the admit card.',
      ],
    },
    {
      heading: 'Framing the photo so the face fills it',
      paragraphs: [
        'The most common NEET photo mistake is a half-body shot. When you crop on this page, zoom in until your head and the top of your shoulders fill most of the frame. Stand in front of a white wall in daylight, face the camera straight on and keep your ears uncovered. A live photograph is also captured while you fill in the form, so the uploaded photo should be recent and look like you do today.',
      ],
    },
    {
      heading: 'Signature, thumb impressions and the lower limit',
      paragraphs: [
        'Remember the 10KB minimum. A tiny, almost-white signature can compress to well under 10KB and be refused even though it is “small enough”. Sign large on white paper and crop close; KbSnap shows the final size and warns you if it falls outside the range. For finger and thumb impressions, press evenly on white paper with a stamp pad, photograph each sheet separately, and use the resize image to KB tool to bring each file under 200KB.',
      ],
    },
  ],
};

export function getExamGuide(examId: string): ExamGuideSection[] | undefined {
  return EXAM_GUIDES[examId];
}

export function countWords(sections: { heading: string; paragraphs: string[] }[]): number {
  return sections
    .flatMap((section) => section.paragraphs)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
}
