// Room Parameter

module.exports = (sequelize, Sequelize) => {
  const psrompar = sequelize.define("psrompar", {
    psromcde: {
      type: Sequelize.STRING(10), // 1
      allowNull: false,
      // Room Code
    },
    psromdsc: {
      type: Sequelize.STRING(255), // 2
      allowNull: false,
      // Room Description
    },
    psrommax: {
      type: Sequelize.INTEGER,
      defaultValue: 0
      // Table Maximum Pax
    },
    psromlds: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Room Local Description
    },
    psrommin: {
      type: Sequelize.DECIMAL(25, 5),
      allowNull: false
      // Room Minimum Spent
    },
    psromdps: {
      type: Sequelize.DECIMAL(25, 5),
      defaultValue: 0
      // Room Reservation Deposit Amount
    },
    psrsvind: {
      type: Sequelize.STRING(1),
      defaultValue: "Y",
      // Room Reserve-able
    },
    psromsts: {
      type: Sequelize.STRING(1),
      defaultValue: "A"
      // Room Status (ROMSTS: A - Active, D - Disabled, M - Under Maintenance)
    },
    psromrmk:{
      type: Sequelize.TEXT,
      // Room Remarks
    },
    psromlmk:{
      type: Sequelize.TEXT
      // Room Local Remarks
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
          fields: ['psromcde', 'psrsvind', 'psromsts']
        }
      ]
    });

  return psrompar;
};