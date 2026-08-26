export const INFO_ROUTES = {
  "/about": {
    type: "info",
    title: "About Document Resizer",
    eyebrow: "Built for application day",
    sections: [
      ["A calmer way to prepare uploads", "Document Resizer helps candidates prepare photographs, signatures, and thumb impressions for online examination forms. The tool runs inside your browser, so the selected image is processed on your device instead of being sent to an application server."],
      ["Use the notification as the final authority", "Exam requirements can change between recruitment cycles and even between application stages. This site provides practical presets and checks, but candidates should compare the selected dimensions, file-size range, format, and visual instructions with the current official notification before submitting."],
      ["Designed for small screens", "The workspace is built around a short mobile workflow: select a document type, choose a source image, position it inside the required frame, process it, and download the result. Controls are deliberately large and the output status is shown before download."],
    ],
  },
  "/privacy-policy": {
    type: "info",
    title: "Privacy Policy",
    eyebrow: "Your files stay in your browser",
    sections: [
      ["Image processing", "Images selected in the resizer are loaded into browser memory and processed with local browser APIs. The application does not upload candidate images to its own server or store generated files on a server."],
      ["Technical data", "A hosting provider may process ordinary technical request data such as an IP address, browser information, and request time when serving this website. This data is separate from the image-processing workflow."],
      ["Advertising and cookies", "If advertising is enabled in the future, third-party providers may use cookies or similar technologies according to their own policies. Any advertising, consent, and personalization settings should be reviewed before those services are enabled."],
      ["Important limitation", "Local processing reduces the application's handling of image data, but it is not a universal legal conclusion. Privacy obligations depend on the complete service, hosting, analytics, advertising, and support setup."],
    ],
  },
  "/terms-of-service": {
    type: "info",
    title: "Terms of Service",
    eyebrow: "Use the output as a preparation aid",
    sections: [
      ["No submission guarantee", "The resizer creates an image that matches the selected preset as closely as the browser can encode it. It cannot guarantee acceptance by an examination portal, because portals may apply additional checks or publish updated requirements."],
      ["Candidate responsibility", "Before uploading, confirm the current official notice, document type, dimensions, file-size range, background requirements, and whether live capture is mandatory. Review the downloaded file before submitting it."],
      ["Availability", "The tool is provided as-is for general preparation. Browser support, device memory, source-image quality, and portal behavior can affect the result."],
    ],
  },
  "/contact": {
    type: "info",
    title: "Contact",
    eyebrow: "Help improve the utility",
    sections: [
      ["Report a requirement change", "When an examination notice changes its image requirements, include the exam name, document type, notification year, and an official source link. Do not send personal photographs, signatures, identity documents, or application credentials."],
      ["Share a technical issue", "For a processing problem, include your browser and device type, the selected preset, and the error message. Keep candidate files private when reporting an issue."],
      ["Publisher feedback", "For site, accessibility, or privacy feedback, use the publisher contact channel configured for this deployment."],
    ],
  },
};
