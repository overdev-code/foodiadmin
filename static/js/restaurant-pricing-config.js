/* =========================================================
   FOODIADMIN – CONFIGURACIÓN DE PRECIOS Y PROMOCIONES

   Usa promotionalPrice para fijar el precio final exacto. Si no se indica,
   adjustmentPercent permite reducir (negativo) o aumentar (positivo) el precio base.

   Para cambiar una campaña solo edita este archivo. Los precios visibles,
   porcentajes y textos promocionales se actualizan automáticamente.
   ========================================================= */
window.FOODI_PRICING_CONFIG = {
  locale: 'es-PE',
  periods: {
    monthly: {
      priceDecimals: 2,
      promotion: {
        enabled: true,
        reason: 'Precio promocional',
        audience: 'nuevos clientes',
        durationMonths: 6,
        validUntil: null
      },
      plans: {
        standard: { basePrice: 117, promotionalPrice: 64.90 },
        plus: { basePrice: 154, promotionalPrice: 94.90 }
      }
    },
    annual: {
      promotion: {
        enabled: true,
        reason: 'Pago anual',
        validUntil: null
      },
      plans: {
        standard: { basePrice: 1480, promotionalPrice: 1249 },
        plus: { basePrice: 1850, promotionalPrice: 1699 }
      }
    }
  }
};
