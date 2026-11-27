'use strict';

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    const publicRole = await strapi
      .query("plugin::users-permissions.role")
      .findOne({ where: { type: "public" } });

    if (!publicRole) return;

    const actions = [
      "api::product.product.find",
      "api::product.product.findOne",
      "api::product.product.create",
      "api::product.product.delete",
      "api::category.category.find",
      "api::category.category.findOne",
      "api::leafy-vegetable.leafy-vegetable.find",
      "api::leafy-vegetable.leafy-vegetable.findOne",
      "api::order.order.create",
      "plugin::upload.content-api.upload",
    ];

    for (const action of actions) {
      const permission = await strapi
        .query("plugin::users-permissions.permission")
        .findOne({
          where: {
            action,
            role: publicRole.id,
          },
        });

      if (!permission) {
        await strapi
          .query("plugin::users-permissions.permission")
          .create({
            data: {
              action,
              role: publicRole.id,
            },
          });
      }
    }
  },
};
