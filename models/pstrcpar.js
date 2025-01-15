// Training Course Parameter

module.exports = (sequelize, Sequelize) => {
  const pstrcpar = sequelize.define("pstrcpar", {
    pstrcref: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Training Reference
    },
    pstrccde: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Course Code (TRNCDE)
    },
    pstrcdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Training Date
    },
    pstrcdsc: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Training Course Description
    },
    pstrclds: {
      type: Sequelize.STRING(255),
      //Training Course Local Description
    },
    pstrcins: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Training Course Instructor
    },
    pstrcsts: {
      type: Sequelize.STRING(10),
      defaultValue: "A"
      // Course Status (TRCSTS: A - Active, R - Rescheduled, C - Cancelled, E - Ended)
    },
    pstrcfrt: {
      type: Sequelize.INTEGER,
      allowNull: false,
      // Course From Time (1000, 1015, 1030 etc)
    },
    pstrctot: {
      type: Sequelize.INTEGER,
      allowNull: false
      // Course To Time (1000, 1015, 1030 etc)
    },
    pstrcven: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Training Course Venue (TRNVEN: SR - Shooting Range, BR - Ballroom) or Facility?
    },
    pstrcmax: {
      type: Sequelize.INTEGER,
      allowNull: false
      // Course Max Capacity (maximum participant exclude instructor)
    },
    pstrccap: {
      type: Sequelize.INTEGER,
      defaultValue: 0
      // Course Capacity (maximum participant exclude instructor)
    },
    pstrcrmk: {
      type: Sequelize.TEXT,
      default: "",
      //Remarks
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Maintenance User
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['pstrcref']
        }
      ]
    });

  return pstrcpar;
};