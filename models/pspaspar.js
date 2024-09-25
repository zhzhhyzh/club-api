// Pass parameter

module.exports = (sequelize, Sequelize) => {
  const pspaspar = sequelize.define(
    "pspaspar",
    {
      pspascde: {
        type: Sequelize.STRING(10),
        allowNull: false
        // Pass Code
      },
      pspasdsc: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Pass Description
      },
      pspaslds: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Pass Local Description
      },
      pspastyp: {
        type: Sequelize.STRING(10),
        defaultValue: "S"
        // Pass Type (PASSTYP: S - Single, M - Multiple)
      },
      pspascap: {
        type: Sequelize.INTEGER,
        defaultValue: 1
        // Pass Capacity 
      },
      pspassts: {
        type: Sequelize.STRING(10),
        defaultValue: "Y"
        // Pass Status (YESORNO: Y - Yes, N - No)
      },
      pspasstd: {
        type: Sequelize.DATE,
        defaultValue: new Date()
        // Pass Status Date
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["pspascde"],
        },
      ],
    }
  );

  return pspaspar;
};
