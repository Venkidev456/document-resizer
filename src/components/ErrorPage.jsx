import React from "react";

export default function ErrorPage({ errorCode = 500, errorMessage = "Something went wrong" }) {
  const errorDetails = {
    500: {
      title: "Internal Server Error",
      emoji: "⚠️",
      message: "Something unexpected happened. Please try again later.",
    },
    503: {
      title: "Service Unavailable",
      emoji: "🔧",
      message: "The service is temporarily unavailable. We're working to fix it.",
    },
  };

  const error = errorDetails[errorCode] || errorDetails[500];

  return (
    <div className="min-h-screen bg-background text-text flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* Error Code Display */}
        <div className="mb-8">
          <h1 className="text-9xl font-black text-error-500 mb-2">{errorCode}</h1>
          <div className="text-5xl mb-4">{error.emoji}</div>
        </div>

        {/* Error Message */}
        <h2 className="text-3xl md:text-4xl font-bold text-error-900 mb-4">
          {error.title}
        </h2>
        <p className="text-lg text-textSecondary mb-8">
          {error.message}
          {errorMessage && errorMessage !== "Something went wrong" && (
            <>
              <br />
              <span className="text-sm mt-2 block">{errorMessage}</span>
            </>
          )}
        </p>

        {/* Recovery Actions */}
        <div className="space-y-4 mb-8">
          <button
            onClick={() => window.location.reload()}
            className="w-full px-6 py-3 bg-error-500 text-white rounded-lg hover:bg-error-600 transition-colors font-medium"
          >
            🔄 Reload Page
          </button>
          <a
            href="/"
            className="block px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
          >
            🏠 Return to Home
          </a>
        </div>

        {/* Helpful Info */}
        <div className="bg-warning-50 p-6 rounded-lg border border-warning-200">
          <h3 className="font-bold text-warning-900 mb-2">💡 Try this:</h3>
          <ul className="text-textSecondary text-sm space-y-1 text-left">
            <li>• Check your internet connection</li>
            <li>• Clear your browser cache</li>
            <li>• Try again in a few moments</li>
            <li>• Use a different browser if the problem persists</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
