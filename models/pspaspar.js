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
        // Pass Type (PASSTYP: S - Single, G - Group)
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
      },
      pspasadv: {
        type: Sequelize.INTEGER,
        defaultValue: 0
        // Appointment in Advance - Value
      },
      pspasadc: {
        type: Sequelize.STRING(10),
        defaultValue: "D"
        // Appointment in Advance - Code (TERMS)
      },
      pspascdv: {
        type: Sequelize.INTEGER,
        defaultValue: 0
        // Cancellation in Advance (Hours)
      },
      pspasrsv: {
        type: Sequelize.INTEGER,
        defaultValue: 0
        // Reschedule in Advance (Hours)
      },
      pspasscr: {
        type: Sequelize.STRING(10),
        defaultValue: "N"
        // Safety Class Required? YESORNO
      }
      ,
      crtuser: {
        type: Sequelize.STRING(255)
        // Creation User
      },
      mntuser: {
        type: Sequelize.STRING(255)
        // Last Maint User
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
