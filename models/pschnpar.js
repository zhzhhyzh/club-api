// Communication Channel Parameter

module.exports = (sequelize, Sequelize) => {
  const pschnpar = sequelize.define("pschnpar", {
    pschncde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      unique: 'unique_key'
      // Channel Code
    },
    pschntyp: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // Channel Type (CHNTYPE: IEML - Infobip Email, TEML - TC Email, WAPP - Whatsapp, AEML - AliCloud Email, OPSH - Onesignal Push Notification)
    },
    pschndsc: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Channel Description
    },
    pschnlds: {
      type: Sequelize.STRING(255)
      // Channel Local Description
    },
    pschnenp: {
      type: Sequelize.TEXT,
      allowNull: false,
      //Channel Endpoint
    },
    pschnaut: {
      type: Sequelize.STRING(10),
      allowNull: false,
      //Channel Authentication Method (AUTHMTD: PWD, APISK)
    },
    pschnunm: {
      type: Sequelize.STRING(255),
      //Channel Username
    },
    pschnpwd: {
      type: Sequelize.STRING(255),
      //Channel password
    },
    pschnapk: {
      type: Sequelize.STRING(255),
      // allowNull: false,
      //Channel API Key
    },
    pschnsrt: {
      type: Sequelize.STRING(255),
      //Channel API Secret
    },
    pschnprt: {
      type: Sequelize.INTEGER,
      //Channel Port
    },
    pschnscc: {
      type: Sequelize.STRING(1),
      default: "N",
      //Channel Secure Connection(YESORNO)
    },
    pschnsnd: {
      type: Sequelize.STRING(255),
      //Channel Sender Name
    },
    pschnsts: {
      type: Sequelize.STRING(1),
      default: "Y",
      allowNull: false,
      //Channel Status(YESORNO)
    },
    pschnstd: {
      type: Sequelize.DATE,
      allowNull: false,
      default: new Date(),
      //Channel Status Date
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
          fields: [
            'pschncde'
          ]
        }
      ]
    });

  return pschnpar;
};
