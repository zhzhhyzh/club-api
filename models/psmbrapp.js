// Member Appointment

module.exports = (sequelize, Sequelize) => {
  const psmbrapp = sequelize.define(
    "psmbrapp",
    {
      psmbruid: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Member ID
      },
      psappref: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Appointment Reference
      },
      psappsrf: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Appointment Short Reference - ShortUID
      },
      psapptyp: {
        type: Sequelize.STRING(10),
        allowNull: false
        // Appointment Type (APPTYPE: P - Passes, C - Classes)
      },
      psextref: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // External Reference -- Trainning Class / Group Reference Number -- Short
      },
      psappdat: {
        type: Sequelize.DATE,
        defaultValue: new Date()
        // Appoinment Date
      },
      psappsts: {
        type: Sequelize.STRING(10),
        defaultValue: "B"
        // Appointment Status (APPMSTS: B - Booked, J - Joined, C - Cancelled, R - Rejected, A - Absent)
      },
      psappstd: {
        type: Sequelize.DATE,
        defaultValue: new Date()
        // Status Date
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["psmbruid", "psappref", 'psappsrf'],
        },
      ],
    }
  );

  return psmbrapp;
};
