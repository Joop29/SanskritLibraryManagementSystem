import React from 'react';
import { useTranslation } from 'react-i18next';

const styles = {
    faqContainer: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        padding: '40px',
        backgroundColor: 'black',
        color: 'white',
    },
    faqTitleContainer: {
        width: '25%',
        textAlign: 'left',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '1.5rem',
        fontWeight: 'bold',
    },
    faqContentContainer: {
        width: '75%',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    },
    faqContent: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '20px',
    },
    faqColumn: {
        width: '50%',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    },
    question: {
        fontWeight: 'bold',
        fontSize: '1.1rem',
    },
    answer: {
        fontSize: '0.9rem',
        lineHeight: '1.5',
        marginTop: '5px',
    },
};

const FAQSection = () => {
    const { t } = useTranslation();

    return (
        <div style={styles.faqContainer}>
            <div style={styles.faqTitleContainer}>
                <h2>{t('faq_title')}</h2>
            </div>
            <div style={styles.faqContentContainer}>
                <div style={styles.faqContent}>
                    <div style={styles.faqColumn}>
                        <div>
                            <div style={styles.question}>{t('faq_how_to_borrow_books')}</div>
                            <p style={styles.answer}>{t('faq_borrow_books_answer_short')}</p>
                        </div>
                        <div>
                            <div style={styles.question}>{t('faq_miss_return_date')}</div>
                            <p style={styles.answer}>{t('faq_miss_return_date_answer_short')}</p>
                        </div>
                        <div>
                            <div style={styles.question}>{t('faq_reserve_book')}</div>
                            <p style={styles.answer}>{t('faq_reserve_book_answer_short')}</p>
                        </div>
                    </div>

                    <div style={styles.faqColumn}>
                        <div>
                            <div style={styles.question}>{t('faq_borrowing_period')}</div>
                            <p style={styles.answer}>{t('faq_borrowing_period_answer_short')}</p>
                        </div>
                        <div>
                            <div style={styles.question}>{t('faq_download_offline')}</div>
                            <p style={styles.answer}>{t('faq_download_offline_answer_short')}</p>
                        </div>
                        <div>
                            <div style={styles.question}>{t('faq_search_books')}</div>
                            <p style={styles.answer}>{t('faq_search_books_answer_short')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FAQSection;
