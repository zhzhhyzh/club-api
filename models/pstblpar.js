// Table Parameter

module.exports = (sequelize, Sequelize) => {
  const pstblpar = sequelize.define("pstblpar", {
    pstblcde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // Table Code
    },
    pstblmin: {
      type: Sequelize.INTEGER,
      allowNull: false
      // Table Minimum Pax
    },
    pstblmax: {
      type: Sequelize.INTEGER,
      // Table Maximum Pax
    },
    psrsvind: {
      type: Sequelize.STRING(1),
      defaultValue: "Y",
      // Table Reserve-able
    },
    pstblsts: {
      type: Sequelize.STRING(1),
      defaultValue: "A"
      // Table Status (TBLSTS: A - Active, D - Disabled, M - Under Maintenance)
    },
    pstbldps: {
      type: Sequelize.DECIMAL(25, 5),
      defaultValue: 0
      // Table Reservation Deposit Amount
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Last Maint User
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['pstblcde', 'psrsvind', 'psrsvsts']
        }
      ]
    });

  return pstblpar;
};