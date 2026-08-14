import numpy as np
from sklearn.ensemble import IsolationForest, RandomForestClassifier
import logging

logger = logging.getLogger(__name__)

class MLRiskEngine:
    def __init__(self):
        self.isolation_forest = IsolationForest(contamination=0.1, random_state=42)
        self.random_forest = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
        self.is_trained = False
        self._train_mock_models()

    def _train_mock_models(self):
        """
        Train the models with synthetic baseline data for the MVP.
        Features: [delays_hours, route_changes, vibration_score, temp_spikes, seal_mismatch]
        """
        logger.info("Training ML Risk Engine models with synthetic cargo data...")
        # 1. Normal shipments (authentic behavior)
        normal_data = np.random.normal(loc=[2.0, 0, 1.5, 0, 5.0], scale=[1.0, 0.1, 0.5, 0.1, 2.0], size=(200, 5))
        
        # 2. Anomalous shipments (tampering/fraud behavior)
        anomalous_data = np.random.normal(loc=[48.0, 3, 6.5, 4, 35.0], scale=[10.0, 1.0, 2.0, 1.0, 10.0], size=(30, 5))
        
        X_train = np.vstack([normal_data, anomalous_data])
        y_train = np.hstack([np.zeros(200), np.ones(30)]) # 0: authentic, 1: fraud

        # Train unsupervised Isolation Forest to detect behavioral drift
        self.isolation_forest.fit(X_train)
        
        # Train supervised Random Forest to predict fraud probability
        self.random_forest.fit(X_train, y_train)
        
        self.is_trained = True
        logger.info("ML Risk Engine models ready.")

    def evaluate_risk(self, delays_hours: float, route_changes: int, vibration_score: float, temp_spikes: int, seal_mismatch: float):
        if not self.is_trained:
            self._train_mock_models()

        # Format input feature vector
        features = np.array([[delays_hours, route_changes, vibration_score, temp_spikes, seal_mismatch]])

        # 1. Isolation Forest (Anomaly Detection)
        # Returns 1 for inliers (normal), -1 for outliers (anomaly)
        iso_pred = self.isolation_forest.predict(features)[0]
        is_anomaly = iso_pred == -1

        # 2. Random Forest (Fraud Probability)
        # Returns probability distribution [prob_authentic, prob_fraud]
        fraud_prob_arr = self.random_forest.predict_proba(features)[0]
        fraud_probability = float(fraud_prob_arr[1]) # Probability of class 1 (fraud)

        # 3. Trust Score Generation (Inverse of risk)
        # Trust score is heavily penalized by anomaly detection and high fraud probability
        base_trust = 100.0
        trust_penalty = (fraud_probability * 100)
        if is_anomaly:
            trust_penalty += 20.0
        
        trust_score = max(0.0, min(100.0, base_trust - trust_penalty))

        # 4. Shipment Health Classification
        if trust_score >= 85:
            classification = "Authentic"
        elif trust_score >= 50:
            classification = "Suspicious Behavioral Drift"
        else:
            classification = "High Risk Tampering"

        return {
            "trust_score": round(trust_score, 2),
            "fraud_probability": round(fraud_probability, 4),
            "is_anomaly": bool(is_anomaly),
            "shipment_health_classification": classification
        }

ml_risk_engine = MLRiskEngine()
