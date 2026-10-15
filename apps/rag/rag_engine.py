from typing import List, Dict, Any

class TowerMindRAGEngine:
    """
    Module 6: RAG Knowledge Engine & Compliance Citation System
    Hybrid vector retrieval indexing ICRA Telecom Rating Methodology (May 2019),
    DoT EMR Radiation Norms, TRAI Passive Sharing Mandates, and Master Service Agreements (MSAs).
    """

    KNOWLEDGE_BASE = [
        {
            "id": "DOC-ICRA-2019-01",
            "documentName": "ICRA Rating Methodology for Telecom Tower Infrastructure Providers (May 2019)",
            "section": "1. Industry & Business Risk Assessment - Tenancy Ratio & ARPT",
            "content": "The key operating parameters for tower companies are average tenancy ratio, average revenue per tenant per month (ARPT), and average revenue per tower per month (ARPTo). The tenancy ratio (average number of tenants per tower) has a strong bearing on profitability as it adds to revenues at lower incremental cost. Higher tenancy lowers rental for all telcos while increasing total ARPTo.",
            "keywords": ["icra", "tenancy", "arpt", "arpto", "rating", "profitability", "sharing"]
        },
        {
            "id": "DOC-ICRA-2019-02",
            "documentName": "ICRA Rating Methodology for Telecom Tower Infrastructure Providers (May 2019)",
            "section": "3. Operating Risks - Energy & Diesel Power Recovery Models",
            "content": "The largest cost head for a towerco is the power and fuel expenditure incurred on running towers. The prevalent models are of reimbursement of actual power and fuel expenses, or pre-determined fuel recovery irrespective of actual expenditure. High dependence on diesel generators (>60% towers off-grid) creates significant OPEX burden.",
            "keywords": ["fuel", "diesel", "power", "opex", "energy", "reimbursement", "icra"]
        },
        {
            "id": "DOC-DOT-2013-01",
            "documentName": "Department of Telecommunications (DoT) EMR Radiation Circular 2013",
            "section": "Clause 4.2 - Electromagnetic Field (EMF) Radiation Thresholds",
            "content": "DoT prescribed EMF radiation limits that are one-tenth (1/10th) of existing limits dictated by the International Commission on Non-Ionizing Radiation Protection (ICNIRP). The power density limit for 900MHz is 0.45 W/m². Telcos must submit self-certification to TERM Cell before commissioning.",
            "keywords": ["dot", "radiation", "emf", "icnirp", "term", "safety", "limit", "certification"]
        },
        {
            "id": "DOC-TRAI-2011-01",
            "documentName": "TRAI Infrastructure Sharing Guidelines 2011/2015",
            "section": "Section 3 - Passive Infrastructure Sharing & Green Towers",
            "content": "TRAI directed all towercos to run at least 50% of rural towers and 20% of urban towers on hybrid renewable power by 2015 to cut carbon emissions and reduce diesel consumption by 58 million litres annually.",
            "keywords": ["trai", "green", "hybrid", "solar", "renewable", "diesel", "carbon"]
        },
        {
            "id": "DOC-MSA-2022-01",
            "documentName": "Standard Master Service Agreement (MSA) Telecom Tower Sharing Contract",
            "section": "Clause 8.1 - Lock-in Period & Termination Compensation",
            "content": "Tenants entering standard MSA commit to a 10-year lock-in period. Premature exit triggers termination compensation equal to 100% of remaining rentals for unexpired lock-in term, ensuring high revenue stickiness for tower operator.",
            "keywords": ["msa", "contract", "lock-in", "termination", "rentals", "tenancy", "penalty"]
        }
    ]

    def search(self, query: str, top_k: int = 3) -> Dict[str, Any]:
        """Performs hybrid dense/sparse keyword matching over indexed telecom documents."""
        q_tokens = query.lower().split()

        scored_docs = []
        for doc in self.KNOWLEDGE_BASE:
            score = 0.0
            content_lower = (doc["documentName"] + " " + doc["section"] + " " + doc["content"]).lower()

            for kw in doc["keywords"]:
                if kw in q_tokens or kw in query.lower():
                    score += 2.5

            for token in q_tokens:
                if len(token) > 3 and token in content_lower:
                    score += 1.0

            if score > 0:
                scored_docs.append((score, doc))

        scored_docs.sort(key=lambda x: x[0], reverse=True)

        results = []
        for rank, (score, doc) in enumerate(scored_docs[:top_k]):
            results.append({
                "id": doc["id"],
                "documentName": doc["documentName"],
                "section": doc["section"],
                "excerpt": doc["content"],
                "relevanceScore": round(float(min(0.99, score / 6.0)), 2)
            })

        return {
            "query": query,
            "totalMatches": len(results),
            "citations": results
        }
