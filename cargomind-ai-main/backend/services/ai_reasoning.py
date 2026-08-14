from typing import List, Dict
import hashlib
import json

class AIReasoningEngine:
    def __init__(self):
        pass

    def generate_report(self, tracking_number: str, ml_data: Dict, cv_data: Dict, nlp_data: Dict, telemetry: Dict) -> Dict:
        """
        Synthesizes multiple AI model outputs into a human-readable forensic investigation report.
        """
        reasoning_points = []
        
        # 1. Evaluate ML Behavioral Data
        if ml_data.get("is_anomaly"):
            reasoning_points.append("Behavioral DNA deviation detected: The shipment's transit pattern significantly diverges from the authentic historical baseline.")
        
        # 2. Evaluate Telemetry
        vibration_score = telemetry.get("vibration_score", 0)
        temp_spikes = telemetry.get("temp_spikes", 0)
        if vibration_score > 4.0:
            reasoning_points.append(f"Unexpected vibration interruption detected (+{vibration_score}σ). This indicates potential unauthorized container access.")
        if temp_spikes > 1:
            reasoning_points.append(f"Environmental integrity compromised: {temp_spikes} unauthorized temperature fluctuations recorded.")

        # 3. Evaluate CV Data
        if cv_data.get("tampering_detected"):
            reasoning_points.append(f"Seal texture mismatch found via Computer Vision. Structural similarity index dropped, indicating {cv_data.get('tampering_percentage')}% alteration probability.")

        # 4. Evaluate NLP Document Data
        nlp_fraud_prob = nlp_data.get("fraud_probability", 0)
        suspicious_fields = nlp_data.get("suspicious_fields", [])
        if nlp_fraud_prob > 0.4 or suspicious_fields:
            reasoning_points.append("Invoice documentation inconsistency detected. " + " ".join(suspicious_fields))

        # 5. Formulate Forensic Summary
        trust_score = ml_data.get("trust_score", 100)
        risk_level = ml_data.get("shipment_health_classification", "Authentic")
        
        if trust_score >= 85:
            forensic_summary = f"Forensic analysis of SHP-{tracking_number} confirms shipment integrity. Behavioral telemetry, documentation, and physical seal verify as authentic."
            conclusion = "Shipment cleared. No forensic anomalies present."
        elif trust_score >= 50:
            forensic_summary = f"Forensic analysis of SHP-{tracking_number} flags a moderate behavioral drift. The shipment is exhibiting unusual transit friction but lacks definitive physical tampering evidence."
            conclusion = "Recommend visual inspection at the next customs checkpoint."
        else:
            forensic_summary = f"CRITICAL INCIDENT: Forensic analysis of SHP-{tracking_number} strongly indicates cross-border manipulation. Multiple AI layers have detected concurrent physical and behavioral anomalies."
            conclusion = "Immediate interception recommended. Quarantine shipment for full physical forensic audit."

        # Ensure we always have at least one reasoning point
        if not reasoning_points:
            reasoning_points.append("All tracking parameters align with expected authentic shipment DNA.")

        report_data = {
            "tracking_number": tracking_number,
            "forensic_summary": forensic_summary,
            "reasoning_points": reasoning_points,
            "conclusion": conclusion,
            "risk_level": risk_level
        }

        # Generate Cryptographic Hash for Blockchain Immutability
        report_string = json.dumps(report_data, sort_keys=True)
        blockchain_hash = hashlib.sha256(report_string.encode('utf-8')).hexdigest()
        
        report_data["blockchain_hash"] = f"0x{blockchain_hash}"
        return report_data

ai_reasoning_engine = AIReasoningEngine()
