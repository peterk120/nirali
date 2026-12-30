const { logActivity } = require('../utils/logger');

async function getOrCreateSettings(StoreSettings) {
  let settings = await StoreSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await StoreSettings.create({ key: 'default' });
  }
  return settings;
}

exports.getPublicSettings = async (req, res) => {
  try {
    const StoreSettings = req.dbModels.StoreSettings;
    const settings = await getOrCreateSettings(StoreSettings);

    const activeCouriers = (settings.courierPartners || []).filter((c) => c.isActive);
    const activeGateways = (settings.paymentGateways || [])
      .filter((g) => g.isActive)
      .map((g) => ({
        id: g.id,
        name: g.name,
        provider: g.provider,
        publicKey: g.publicKey || '',
        label: g.label,
        description: g.description,
        minOrderAmount: g.minOrderAmount,
        maxOrderAmount: g.maxOrderAmount,
      }));

    res.status(200).json({
      success: true,
      data: {
        courierPartners: activeCouriers,
        paymentGateways: activeGateways,
        shippingConfig: settings.shippingConfig,
        festiveTheme: settings.festiveTheme || { activeTheme: 'none', customBannerText: '', intensity: 'subtle' },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAdminSettings = async (req, res) => {
  try {
    const StoreSettings = req.dbModels.StoreSettings;
    const settings = await getOrCreateSettings(StoreSettings);
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateAdminSettings = async (req, res) => {
  try {
    const StoreSettings = req.dbModels.StoreSettings;
    const { courierPartners, paymentGateways, shippingConfig, festiveTheme } = req.body;

    const settings = await getOrCreateSettings(StoreSettings);

    if (Array.isArray(courierPartners)) {
      settings.courierPartners = courierPartners;
    }
    if (Array.isArray(paymentGateways)) {
      settings.paymentGateways = paymentGateways;
    }
    if (shippingConfig && typeof shippingConfig === 'object') {
      settings.shippingConfig = {
        freeShippingThreshold: Number(shippingConfig.freeShippingThreshold ?? settings.shippingConfig.freeShippingThreshold),
        defaultShippingCost: Number(shippingConfig.defaultShippingCost ?? settings.shippingConfig.defaultShippingCost),
      };
    }
    if (festiveTheme && typeof festiveTheme === 'object') {
      settings.festiveTheme = {
        activeTheme: festiveTheme.activeTheme || 'none',
        customBannerText: festiveTheme.customBannerText || '',
        intensity: festiveTheme.intensity || 'subtle',
      };
    }

    await settings.save();

    if (req.user?.id) {
      await logActivity(req.dbModels, {
        userId: req.user.id,
        action: 'UPDATE_STORE_SETTINGS',
        details: `Updated courier partners (${settings.courierPartners.length}) and payment gateways (${settings.paymentGateways.length})`,
      }).catch(() => {});
    }

    res.status(200).json({
      success: true,
      data: settings,
      message: 'Store settings updated successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
