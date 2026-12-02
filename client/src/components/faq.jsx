import '../style/layout.css';
import '../style/faq.css';

const FAQ = () => {
    return (
        <div>
            <div className="header-container">
                <h2 className="layout-title">FAQ</h2>
            </div>
            <div className="faq-container">
                <div className="question">
                    <h3 className="layout-subtitle">How do I create a character?</h3>
                    <p>In order to create a character using sheet, you must first register and login to your account. Once you are logged in you will be able to access your character.</p>
                </div>
                <div className="question">
                    <h3 className="layout-subtitle">Can I edit my character once I have created it?</h3>
                    <p>Yes! You will be able to edit and delete your characters after you create them.</p>
                </div>
                <div className="question">
                    <h3 className="layout-subtitle">Why would I create a character?</h3>
                    <p>You can use your character for your offline roleplaying games. As your character levels up you can update your character with their higher experience and level.</p>
                </div>
                <div className="question">
                    <h3 className="layout-subtitle">Is your site going to have more features?</h3>
                    <p>Absolutely! As we receive more user feedback we will continue to update the web site to reflect more complex characters.</p>
                </div>
                <div className="question">
                    <h3 className="layout-subtitle">What if my friends' characters are better than my characters?</h3>
                    <p>If you play more and advance, you can become even stronger than your friend.</p>
                </div>
                <div className="question">
                    <h3 className="layout-subtitle">What does a mage do?</h3>
                    <p>A mage specializes uses in one of the following arcane, frost and fire magic to obliterate their enemies or conjure mana biscuits.</p>
                </div>
            </div>
        </div>
    );
};

export default FAQ;