const analyticsService = require("../services/analyticsService");

const getAnalytics = async (_req, res, next) => {
    try {
        const analytics = await analyticsService.getAnalytics();

        return res.status(200).json({
            success: true,
            data: analytics,
        });
    } catch (error) {
        return next(error);
    }
};

const exportAnalyticsCsv = async (_req, res, next) => {
    try {
        const csv = await analyticsService.exportAnalyticsCsv();

        return res
            .status(200)
            .setHeader("Content-Type", "text/csv; charset=utf-8")
            .setHeader(
                "Content-Disposition",
                'attachment; filename="hr-stack-analytics.csv"'
            )
            .send(csv);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getAnalytics,
    exportAnalyticsCsv,
};