// Member Upgrade Package Request

module.exports = (sequelize, Sequelize) => {
  const psupgreq = sequelize.define("psupgreq", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psupgref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Upgrade Plan Reference
    },
    psodrref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Order Reference
    },
    psupgpln: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Selected Plan
    },
    psupgsts: {
      type: Sequelize.STRING(10),
      defaultValue: "PPY"
      // Upgrade Status -- follow payment status
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psupgref', 'psodrnum']
        }
      ]
    });

  return psupgreq;
};