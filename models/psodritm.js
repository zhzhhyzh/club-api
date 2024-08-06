// Order Item

module.exports = (sequelize, Sequelize) => {
  const psodritm = sequelize.define("psodritm", {
    psodrref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Order Reference
    },
    psprdcde: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Product Code
    },
    psprdqnt: {
      type: Sequelize.INTEGER,
      allowNull: false
      // Product Quantity
    },
    psprdprc: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Product Price
    },
    psprddpc: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Product Discounted Price
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psodrref', 'psprdcde']
        }
      ]
    });

  return psodritm;
};