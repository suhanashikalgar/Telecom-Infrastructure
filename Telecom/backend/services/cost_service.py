import os
import yaml

class FinancialCostService:
    """
    Cost & Financial ROI Analysis Engine.
    Computes CAPEX, OPEX, annual savings, projected revenue, and ROI payback period.
    Grounds calculations in config/cost_config.yaml.
    """
    def __init__(self, cost_config_path='config/cost_config.yaml'):
        self.cost_config = self._load_cost_config(cost_config_path)

    def _load_cost_config(self, path):
        if os.path.exists(path):
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    return yaml.safe_load(f)
            except Exception:
                pass
        return {
            'capex': {
                'ground_based_macro_tower': 150000,
                'rooftop_tower': 85000,
                'small_cell_micro_node': 35000,
                'existing_tower_upgrade': 25000,
                'tenant_addition': 15000
            },
            'opex_annual': {
                'macro_tower_site_lease': 12000,
                'macro_tower_maintenance_power': 18000,
                'small_cell_lease_power': 4500
            },
            'roi': {
                'monthly_revenue_per_sub_user': 8.50,
                'target_breakeven_months': 24
            }
        }

    def calculate_project_financials(self, num_macro_new=1, num_upgrades=0, num_tenants=0, num_small_cells=0, target_users=5000):
        """
        Calculates total CAPEX, annual OPEX, projected subscriber ARPU revenue, and ROI payback period.
        """
        capex_cfg = self.cost_config['capex']
        opex_cfg = self.cost_config['opex_annual']
        roi_cfg = self.cost_config.get('roi', {})
        
        arpu_monthly = float(roi_cfg.get('monthly_revenue_per_sub_user', 8.50))
        
        # CAPEX Calculation
        capex_macro = num_macro_new * capex_cfg.get('ground_based_macro_tower', 150000)
        capex_upgrades = num_upgrades * capex_cfg.get('existing_tower_upgrade', 25000)
        capex_tenants = num_tenants * capex_cfg.get('tenant_addition', 15000)
        capex_small = num_small_cells * capex_cfg.get('small_cell_micro_node', 35000)
        
        total_capex = capex_macro + capex_upgrades + capex_tenants + capex_small
        
        # Savings compared to building all new macro towers
        equivalent_all_new_macro = (num_macro_new + num_upgrades + num_tenants + num_small_cells) * capex_cfg.get('ground_based_macro_tower', 150000)
        capex_savings = max(0, equivalent_all_new_macro - total_capex)
        
        # Annual OPEX Calculation
        annual_opex = (num_macro_new * opex_cfg.get('macro_tower_maintenance_power', 18000)) + \
                      (num_upgrades * 8000) + \
                      (num_tenants * 5000) + \
                      (num_small_cells * opex_cfg.get('small_cell_lease_power', 4500))
                      
        # Estimated Annual Subscriber Revenue Contribution
        annual_revenue = target_users * arpu_monthly * 12 * 0.25 # 25% revenue contribution factor
        
        # ROI Payback Period (Months)
        net_annual_profit = max(1000.0, annual_revenue - annual_opex)
        payback_months = round(min(60.0, max(6.0, (total_capex / net_annual_profit) * 12.0)), 1) if total_capex > 0 else 0
        roi_pct_3yr = round(min(250.0, max(0.0, ((net_annual_profit * 3 - total_capex) / max(1, total_capex)) * 100.0)), 1)

        return {
            "total_capex_usd": total_capex,
            "capex_savings_usd": capex_savings,
            "annual_opex_usd": annual_opex,
            "projected_annual_revenue_usd": round(annual_revenue, 2),
            "payback_period_months": payback_months,
            "roi_3year_pct": roi_pct_3yr,
            "breakdown": {
                "macro_towers_new": f"{num_macro_new} x ${capex_cfg.get('ground_based_macro_tower', 150000):,}",
                "tower_upgrades": f"{num_upgrades} x ${capex_cfg.get('existing_tower_upgrade', 25000):,}",
                "tower_tenants": f"{num_tenants} x ${capex_cfg.get('tenant_addition', 15000):,}",
                "small_cells": f"{num_small_cells} x ${capex_cfg.get('small_cell_micro_node', 35000):,}"
            }
        }
