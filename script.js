/**
 * NFC Linktree Script
 * Extracts dominant color from the developer.jpeg and applies it 
 * as CSS variables to generate a dynamic theme matching the user's photo.
 */

document.addEventListener('DOMContentLoaded', () => {
    const img = document.getElementById('profile-img');

    // Function to apply colors to root
    const applyColors = (colorArray) => {
        const root = document.documentElement;
        // Make sure the extracted color has at least a bit of brightness 
        // to be visible on the dark background.
        let [r, g, b] = colorArray;

        // If the color is too dark, bump it up. Assuming threshold of 60 
        const brightness = Math.round(((parseInt(r) * 299) +
                                    (parseInt(g) * 587) +
                                    (parseInt(b) * 114)) / 1000);

        if (brightness < 60) {
            // Brighten up to make the text/glow visible against pitch black
            r = Math.min(255, r + 50);
            g = Math.min(255, g + 50);
            b = Math.min(255, b + 50);
        }

        root.style.setProperty('--dyn-r', r);
        root.style.setProperty('--dyn-g', g);
        root.style.setProperty('--dyn-b', b);
        
        console.log(`Applied dynamic color: rgb(${r}, ${g}, ${b})`);
    };

    // Use ColorThief to get dominant color
    const extractColor = () => {
        try {
            const colorThief = new ColorThief();
            // ColorThief returns an array [r, g, b]
            const dominantColor = colorThief.getColor(img);
            if(dominantColor && dominantColor.length === 3) {
                 applyColors(dominantColor);
            }
        } catch (error) {
            console.warn("Could not extract color using ColorThief (likely CORS or local file scheme restriction). Falling back to default styling.", error);
            // Default grey/blueish nice fallback in case of local file restriction
            applyColors([120, 130, 140]); 
        }
    };

    // Ensure the image has loaded completely before attempting to parse it
    if (img.complete) {
        extractColor();
    } else {
        img.addEventListener('load', function() {
            extractColor();
        });
        
        // Handle error e.g. if developer.jpeg doesn't exist
        img.addEventListener('error', function() {
            console.warn('Profile image failed to load, keeping default theme.');
            applyColors([100, 100, 100]); // Grey
        });
    }
});
