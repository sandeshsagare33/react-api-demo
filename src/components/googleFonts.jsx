import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";


// GoogleFontsRandom
// Props:
//  - apiKey (optional) : string - Google Fonts API key (fallback to Vite env VITE_GOOGLE_FONTS_API_KEY)
//  - sampleCount (optional) : number - how many random fonts to show (default 6)
export default function GoogleFontsRandom({ apiKey: propApiKey, sampleCount = 6 }) {
	const envKey = import.meta.env.VITE_GOOGLE_FONTS_API_KEY;
	const API_KEY = propApiKey || envKey || "AIzaSyBL8T9rcapmRcwBQcpXLlJlqYw7Z-R3qPk"; ;

	const [allFonts, setAllFonts] = useState([]);
	const [shownFonts, setShownFonts] = useState([]);
	const [paragraph, setParagraph] = useState(
		"The quick brown fox jumps over the lazy dog."
	);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		if (!API_KEY) {
			setError(
				"No Google Fonts API key found. Set VITE_GOOGLE_FONTS_API_KEY in your Vite env or pass apiKey prop."
			);
			return;
		}

		let cancelled = false;
		setLoading(true);
		setError("");

		axios
			.get(`https://www.googleapis.com/webfonts/v1/webfonts?sort=alpha&key=${API_KEY}`)
			.then((res) => {
				if (cancelled) return;
				setAllFonts(res.data.items || []);
			})
			.catch((err) => {
				if (cancelled) return;
				setError(
					`Failed to load fonts: ${err.response?.data?.error?.message || err.message}`
				);
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});

		return () => {
			cancelled = true;
		};
	}, [API_KEY]);

	// Inject font link tag for a family if not already present
	const loadFontLink = (family) => {
		const familyForUrl = family.replace(/ /g, "+");
		const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
			familyForUrl
		)}&display=swap`;
		if (!document.querySelector(`link[href="${href}"]`)) {
			const link = document.createElement("link");
			link.rel = "stylesheet";
			link.href = href;
			document.head.appendChild(link);
		}
	};

	const showRandomFonts = () => {
		setError("");
		if (!allFonts || allFonts.length === 0) {
			setError("Font list is empty or not loaded yet.");
			return;
		}

		const shuffled = [...allFonts].sort(() => 0.5 - Math.random()).slice(0, sampleCount);
		shuffled.forEach((f) => loadFontLink(f.family));
		setShownFonts(shuffled);
	};

	return (
		<div className="h-screen flex items-center justify-center bg-gray-50 p-6">
			<div className="p-4 bg-gray-50 rounded-md w-full max-w-4xl">
				<h3 className="text-xl font-semibold text-gray-700 mb-3">🎨 Google Fonts Random Preview</h3>

				{!API_KEY && (
					<div className="text-sm text-red-600 mb-3">
						No API key provided. Set <code className="bg-white px-1 rounded">VITE_GOOGLE_FONTS_API_KEY</code> or pass <code className="bg-white px-1 rounded">apiKey</code> prop.
					</div>
				)}

				<div className="mb-3">
					<textarea
						value={paragraph}
						onChange={(e) => setParagraph(e.target.value)}
						rows={3}
						className="w-full p-2 rounded border border-gray-200 resize-none bg-white text-gray-800"
						placeholder="Type or paste your paragraph here..."
					/>
				</div>

				<div className="flex items-center gap-2 mb-4">
					<button
						onClick={showRandomFonts}
						className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-60"
						disabled={loading || !API_KEY}
					>
						{loading ? "Loading fonts..." : "Show Random Fonts"}
					</button>

					<div className="text-sm text-gray-600">{allFonts.length} fonts available</div>
				</div>

				{error && <div className="text-red-600 text-sm mb-3">{error}</div>}

				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
					{shownFonts.map((f) => (
						<div key={f.family} className="p-4 bg-white rounded shadow-sm">
							<div className="text-sm text-gray-500 mb-2">{f.family}</div>
							<div className="text-lg text-gray-800" style={{ fontFamily: `'${f.family}', sans-serif` }}>
								{paragraph}
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

