import cv2
import numpy as np
from skimage.metrics import structural_similarity as ssim
import base64

class CVEngine:
    @staticmethod
    def _decode_image(image_bytes: bytes) -> np.ndarray:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        return img

    @staticmethod
    def _encode_image(image: np.ndarray) -> str:
        _, buffer = cv2.imencode('.jpg', image)
        return base64.b64encode(buffer).decode('utf-8')

    def analyze_shipment_images(self, original_bytes: bytes, current_bytes: bytes):
        """
        Analyzes two images for seal tampering and cargo mismatch using SSIM.
        """
        original_img = self._decode_image(original_bytes)
        current_img = self._decode_image(current_bytes)

        # Resize to standard dimensions for comparison
        target_size = (600, 400)
        original_resized = cv2.resize(original_img, target_size)
        current_resized = cv2.resize(current_img, target_size)

        # Convert to grayscale
        gray_original = cv2.cvtColor(original_resized, cv2.COLOR_BGR2GRAY)
        gray_current = cv2.cvtColor(current_resized, cv2.COLOR_BGR2GRAY)

        # Compute SSIM
        # Setting full=True returns the diff image
        score, diff = ssim(gray_original, gray_current, full=True)
        diff = (diff * 255).astype("uint8")

        # Calculate Tampering Percentage
        similarity_percentage = score * 100
        tampering_percentage = 100 - similarity_percentage

        # Threshold the difference image to isolate significant changes
        # Values lower than 200 in diff mean they are less similar
        thresh = cv2.threshold(diff, 200, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)[1]

        # Find contours of the changed regions
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        # Draw bounding boxes around significant changes
        tampering_detected = False
        highlighted_image = current_resized.copy()
        
        for c in contours:
            area = cv2.contourArea(c)
            if area > 400: # Ignore tiny noise
                tampering_detected = True
                x, y, w, h = cv2.boundingRect(c)
                # Draw red box around manipulated area
                cv2.rectangle(highlighted_image, (x, y), (x + w, y + h), (0, 0, 255), 2)
                cv2.putText(highlighted_image, 'ALTERED', (x, y - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 2)

        # Generate AI Explanation
        if tampering_percentage > 15:
            explanation = f"Critical mismatch detected. Cargo geometry or seal structure has been altered. {len(contours)} distinct manipulated regions found. Structural similarity is only {similarity_percentage:.1f}%."
            risk_level = "HIGH"
        elif tampering_percentage > 5:
            explanation = "Moderate variations detected. Could be due to slight shift during transit, but warrants visual inspection."
            risk_level = "MEDIUM"
        else:
            explanation = "Shipment visually matches origin baseline perfectly. No tampering detected."
            risk_level = "LOW"

        return {
            "similarity_score": round(similarity_percentage, 2),
            "tampering_percentage": round(tampering_percentage, 2),
            "risk_level": risk_level,
            "tampering_detected": tampering_detected,
            "ai_explanation": explanation,
            "highlighted_image_base64": self._encode_image(highlighted_image)
        }

cv_engine = CVEngine()
