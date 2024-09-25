// Passes Participant Information

module.exports = (sequelize, Sequelize) => {
  const pspaspac = sequelize.define(
    "pspaspac",
    {
      pspasref: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Pass Reference
      },
      psmbruid: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Member UID -- If Applicable
      },
      pspacnme: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Participant Name
      },
      pspaceml: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Participant Email Address
      },
      pspacphn: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Participant Phone Number
      },
      pspacatd: {
        type: Sequelize.STRING(10),
        defaultValue: "N"
        // Pass Attendance (YESORNO: Y - Yes, N - No)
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
          fields: ["pspasref", "pspascde", "psmbruid"],
        },
      ],
    }
  );

  return pspaspac;
};
