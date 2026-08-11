import streamlit as st
import pandas as pd
from utils.helpers import load_telecom_data, apply_custom_css

st.set_page_config(
    page_title="Telecom Infrastructure Platform",
    page_icon="📡",
    layout="wide",
    initial_sidebar_state="expanded"
)

apply_custom_css()

# Header Banner
st.markdown("""
<div class="header-banner">
    <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
            <h1 class="header-title">📡 AI-Native Telecom Infrastructure Intelligence Platform</h1>
            <p class="header-subtitle">Enterprise Decision Support, Land Intelligence, Asset Health & Prescriptive NOC Control Center</p>
        </div>
        <span class="ai-badge">DATA_MODE: REAL (Ingested Zip Data)</span>
    </div>
</div>
""", unsafe_allow_html=True)

# Load data to verify platform readiness
df = load_telecom_data()

st.markdown("""
### 🌐 Welcome to the Enterprise Telecom Platform

Select a module from the **left sidebar navigation** to explore analytics, spatial maps, tower site recommendations, asset health diagnostics, prescriptive maintenance NOC dispatches, and autonomous agentic AI workflows:

1. **📊 Executive Overview (`pages/1_Executive_Overview.py`)**: High-level C-suite KPI metrics, active subscriber counts, grid status, and high-impact AI recommendations.
2. **🗺️ GIS Spatial Map (`pages/2_GIS_Spatial_Map.py`)**: Multi-layer interactive map with explicit differentiation between **Government Land (Purple)** and **Private Commercial Land (Orange)** assets.
3. **🗼 Tower Recommendations (`pages/3_Tower_Recommendations.py`)**: Greenfield 5G site placement powered by DBSCAN spatial clustering, land acquisition feasibility scoring, and the "Do Not Always Build a New Tower" hierarchy.
4. **🔬 Asset Health (`pages/4_Asset_Health.py`)**: Supervised XGBoost hardware failure prediction, Isolation Forest telemetry anomaly detection, and SHAP root-cause factor attributions.
5. **🛠️ Maintenance NOC (`pages/5_Maintenance_NOC.py`)**: Prescriptive work order queue, P1-P4 priority scoring, land access clearance gate passes, interactive field crew dispatching, and failover capacity load absorption analysis.
6. **🤖 Agentic AI & RAG Center (`pages/6_Agentic_AI_Center.py`)**: 13-agent autonomous workflow orchestrator, grounded 3GPP vector search, and Human-in-the-Loop governance gate console.
""")

st.markdown("<br>", unsafe_allow_html=True)

# Quick Metrics Bar
m1, m2, m3, m4 = st.columns(4)
with m1:
    st.metric("Total Managed Tower Assets", f"{len(df):,}", "Active Infrastructure Grid")
with m2:
    govt_count = len(df[df['Land_Ownership'] == 'GOVERNMENT'])
    st.metric("Government Land Sites", f"{govt_count:,}", "Municipal / DoT Lease")
with m3:
    priv_count = len(df[df['Land_Ownership'] == 'PRIVATE'])
    st.metric("Private Land Sites", f"{priv_count:,}", "Commercial Rooftop Lease")
with m4:
    total_traffic = df['Traffic_Gbps'].sum()
    st.metric("Total Data Volume", f"{total_traffic:,.1f} Gbps", "Network Load")

st.markdown("---")
st.success("🟢 Platform System Status: All 6 Enterprise Modules Online & Operational.")
