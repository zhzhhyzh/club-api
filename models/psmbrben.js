// Member Transaction

module.exports = (sequelize, Sequelize) => {
  const psmbrben = sequelize.define("psmbrben", {
    psmbruid: {
      type: Sequelize.STRING(25),
      allowNull: false,
      // Member ID
    },
    psbenref: {
      type: Sequelize.STRING(50),
      // Benefit Award Reference
    },
    psbensts: {
      type: Sequelize.STRING(10),
      defaultValue: "Y"
      // Award Status ( General Code - YESORNO )
    },
    psbenstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Award Status Date
    },
    psvchcde: {
      type: Sequelize.STRING(25),
      allowNull: false
      // Award Voucher Code
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psvchcde']
        }
      ]
    });

  return psmbrben;
};